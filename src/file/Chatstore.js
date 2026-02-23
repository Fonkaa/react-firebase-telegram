import { create } from "zustand";
import { useUserstore } from "./Userstore";

export const useChatstore = create((set) => ({
  chatId: null,
  user: null,
  isCurrentUserBlocked: false,
  isReceiverBlocked: false,

  changeChat: (chatId, user) => {
  const currentUser = useUserstore.getState().currentUser;

  // If THEY blocked ME
  if (user.blocked?.includes(currentUser.id)) {
    return set({
      chatId,
      user,
      isCurrentUserBlocked: false,
      isReceiverBlocked: true,
    });
  }

  // If I blocked THEM
  if (currentUser.blocked?.includes(user.id)) {
    return set({
      chatId,
      user,
      isCurrentUserBlocked: true,
      isReceiverBlocked: false,
    });
  }

  // Normal case
  return set({
    chatId,
    user,
    isCurrentUserBlocked: false,
    isReceiverBlocked: false,
  });
},
  changeBlock: () => {
    set((state) => ({
      ...state,
      isReceiverBlocked: !state.isReceiverBlocked,
    }));
  },
}));