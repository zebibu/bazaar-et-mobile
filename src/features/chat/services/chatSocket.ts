type EventHandler<T = unknown> = (payload: T) => void;

type ChatSocketEventMap = {
  receive_message: EventHandler;
  typing_start: EventHandler;
  typing_stop: EventHandler;
  message_read: EventHandler;
  offer_sent: EventHandler;
  offer_accepted: EventHandler;
  offer_rejected: EventHandler;
};

export class ChatSocketService {
  private handlers = new Map<keyof ChatSocketEventMap, Set<EventHandler>>();
  private connected = false;

  connect() {
    this.connected = true;
  }

  disconnect() {
    this.connected = false;
    this.handlers.clear();
  }

  joinConversation(conversationId: string) {
    return { conversationId, joined: true };
  }

  leaveConversation(conversationId: string) {
    return { conversationId, left: true };
  }

  emit(event: keyof ChatSocketEventMap, payload: unknown) {
    this.handlers.get(event)?.forEach((handler) => handler(payload));
  }

  on(event: keyof ChatSocketEventMap, handler: EventHandler) {
    const current = this.handlers.get(event) ?? new Set<EventHandler>();
    current.add(handler);
    this.handlers.set(event, current);
    return () => current.delete(handler);
  }

  isConnected() {
    return this.connected;
  }
}

export const chatSocket = new ChatSocketService();
