import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AfterViewChecked, ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat implements AfterViewChecked,OnInit  {

   userInput = '';
  messages: any[] = [];
  isLoading = false;

  chatList: any[] = [];
  currentChatId: string = '';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
      private zone: NgZone   

  ) {}

  // ✅ Load all chats on start
  ngOnInit() {
    this.loadChats();
  }

  // ✅ Load chat list (sidebar)
  loadChats() {
    this.http.get<any[]>('http://localhost:3000/chats')
      .subscribe(data => {
        this.chatList = data;
      });
  }

  // ✅ Create new chat
  createNewChat() {
    this.http.post<any>('http://localhost:3000/new-chat', {})
      .subscribe(chat => {
        this.currentChatId = chat._id;
        this.messages = [];
        this.loadChats();
      });
  }

  // ✅ Load selected chat
loadChat(chatId: string) {
  this.currentChatId = chatId;

  this.http.get<any>(`http://localhost:3000/chat/${chatId}`)
    .subscribe(chat => {
      this.messages = chat.messages;

      // ✅ scroll to bottom after loading
      setTimeout(() => {
        const chatBox = document.querySelector('.chat-box');
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
      }, 100);
    });
}

  // ✅ Send message
  sendMessage() {
  if (!this.userInput) return;

  const userMsg = this.userInput;

  // show user message
  this.messages.push({ role: 'user', content: userMsg });

  this.isLoading = true;
  this.userInput = '';

  // ✅ STEP 1: If no chat → create it first
  if (!this.currentChatId) {
    this.http.post<any>('http://localhost:3000/new-chat', {})
      .subscribe(newChat => {
        this.currentChatId = newChat._id;
        this.loadChats();

        // ✅ AFTER creating chat → send message
        this.sendMessageToChat(userMsg);
      });
  } else {
    this.sendMessageToChat(userMsg);
  }
}

sendMessageToChat(userMsg: string) {
  this.http.post<any>(`http://localhost:3000/chat/${this.currentChatId}`, {
    message: userMsg
  }).subscribe({
    next: (res) => {
      const fullText = res.reply;
      let index = 0;

      const aiMessage = { role: 'assistant', content: '' };
      this.messages.push(aiMessage);


      
this.typeMessage(fullText, aiMessage); 

      
    },

    error: () => {
      this.messages.push({
        role: 'assistant',
        content: 'Error: Unable to get response'
      });
      this.isLoading = false;
    }
  });
}


deleteChat(chatId: string) {

  if (!confirm("Delete this chat?")) return; // optional safety

  this.http.delete(`http://localhost:3000/chat/${chatId}`)
    .subscribe(() => {

      // remove from sidebar
      this.chatList = this.chatList.filter(c => c._id !== chatId);

      // if current chat deleted → reset UI
      if (this.currentChatId === chatId) {
        this.currentChatId = '';
        this.messages = [];
      }
    });
}

typeMessage(fullText: string, aiMessage: any) {
  let index = 0;

  const type = () => {
    if (index < fullText.length) {
      aiMessage.content += fullText[index];
      index++;

      this.cdr.detectChanges();

      setTimeout(type, 15); // 🔥 speed (10–30 best range)
    } else {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  };

  type();
}

  // ✅ Auto scroll
  ngAfterViewChecked() {
    const chatBox = document.querySelector('.chat-box');
    if (chatBox) {
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }


}
