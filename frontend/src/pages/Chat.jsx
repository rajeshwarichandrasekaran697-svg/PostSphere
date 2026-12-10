import { useEffect, useState, useRef } from "react";
import { connectSocket, getSocket } from "../services/socket";
import TypingIndicator from "../components/TypingIndicator";
import { useSelector } from "react-redux";
import API from "../services/api";
import "./Chat.css";

function Chat() {
  const { user, accessToken } = useSelector((state) => state.auth);

  const currentUserId = user?._id || user?.id || user?.userId;

  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);
  // Load users and conversations
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, conversationsRes] = await Promise.all([
          API.get("/users/chat-users"),
          API.get("/chat/conversations"),
        ]);

        setUsers(usersRes.data.users || []);
        setConversations(conversationsRes.data.conversations || []);
      } catch (error) {
        console.error("Chat loading error:", error);
      }
    };

    fetchData();
  }, []);

  // Socket connection and real-time messages
  useEffect(() => {
    if (!accessToken) return;

    const socket = connectSocket(accessToken);
    if (!socket) return;

    const handleNewMessage = (message) => {
      if (
        selectedConversation &&
        message.conversationId === selectedConversation._id
      ) {
        setMessages((prev) => {
          if (prev.some((item) => item._id === message._id)) {
            return prev;
          }

          return [...prev, message];
        });
      }

      API.get("/chat/conversations")
        .then((res) => setConversations(res.data.conversations || []))
        .catch(console.error);
    };

    socket.on("newMessage", handleNewMessage);
    const handleUserTyping = ({ userId }) => {
      if (userId !== currentUserId) {
        setTypingUser(userId);
      }
    };

    const handleUserStoppedTyping = ({ userId }) => {
      if (userId !== currentUserId) {
        setTypingUser(null);
      }
    };

    socket.on("userTyping", handleUserTyping);
    socket.on("userStoppedTyping", handleUserStoppedTyping);
    if (selectedConversation) {
      socket.emit("joinConversation", selectedConversation._id);
    }

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("userTyping", handleUserTyping);
      socket.off("userStoppedTyping", handleUserStoppedTyping);
    };
  }, [accessToken, selectedConversation]);

  // Open or create conversation
  const openChat = async (receiverId) => {
    try {
      setLoading(true);

      const response = await API.post("/chat/conversation", {
        receiverId,
      });

      const conversation = response.data.conversation;

      setSelectedConversation(conversation);

      const messagesRes = await API.get(`/chat/${conversation._id}/messages`);

      setMessages(messagesRes.data.messages || []);
    } catch (error) {
      console.error("Open chat error:", error);
      alert(error.response?.data?.message || "Unable to open chat");
    } finally {
      setLoading(false);
    }
  };

  const handleTextChange = (e) => {
    const value = e.target.value;
    setText(value);

    const socket = getSocket();

    if (!selectedConversation || !socket) return;

    if (value.trim() && !isTypingRef.current) {
      socket.emit("typing", selectedConversation._id);
      isTypingRef.current = true;
    }

    clearTimeout(typingTimeoutRef.current);

    if (value.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("stopTyping", selectedConversation._id);
        isTypingRef.current = false;
      }, 1200);
    } else {
      socket.emit("stopTyping", selectedConversation._id);
      isTypingRef.current = false;
    }
  };

  // Send message
  const sendMessage = async (e) => {
    e.preventDefault();

    if (!text.trim() || !selectedConversation) return;

    const socket = getSocket();

    clearTimeout(typingTimeoutRef.current);

    if (isTypingRef.current && socket) {
      socket.emit("stopTyping", selectedConversation._id);
      isTypingRef.current = false;
    }

    setTypingUser(null);

    try {
      const response = await API.post(
        `/chat/${selectedConversation._id}/messages`,
        { text },
      );

      const newMessage = response.data.newMessage;

      setMessages((prev) => {
        if (prev.some((item) => item._id === newMessage._id)) {
          return prev;
        }

        return [...prev, newMessage];
      });

      setText("");

      const conversationsRes = await API.get("/chat/conversations");
      setConversations(conversationsRes.data.conversations || []);
    } catch (error) {
      console.error("Send message error:", error);
      alert(error.response?.data?.message || "Message failed");
    }
  };

  const getOtherUser = (conversation) =>
    conversation.participants?.find(
      (participant) => participant._id !== currentUserId,
    );

  return (
    <div className="chat-page">
      <aside className="chat-sidebar">
        <h2>Messages</h2>

        <h4>Users</h4>

        {users.map((chatUser) => (
          <button
            className="chat-user"
            key={chatUser._id}
            onClick={() => openChat(chatUser._id)}
          >
            <img src={chatUser.profileImage || "/default-avatar.png"} alt="" />
            <span>{chatUser.name}</span>
          </button>
        ))}

        <h4>Recent Chats</h4>

        {conversations.map((conversation) => {
          const otherUser = getOtherUser(conversation);

          if (!otherUser) return null;

          return (
            <button
              className="chat-user"
              key={conversation._id}
              onClick={() => openChat(otherUser._id)}
            >
              <img
                src={otherUser.profileImage || "/default-avatar.png"}
                alt=""
              />
              <span>{otherUser.name}</span>
              <small>
                {conversation.lastMessage?.text || "Start chatting"}
              </small>
            </button>
          );
        })}
      </aside>

      <main className="chat-main">
        {selectedConversation ? (
          <>
            <div className="chat-header">
              <h3>{getOtherUser(selectedConversation)?.name || "Chat"}</h3>
            </div>

            <div className="chat-messages">
              {loading ? (
                <p>Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="empty-chat">Start your conversation!</p>
              ) : (
                messages.map((message) => {
                  const senderId = message.senderId?._id || message.senderId;

                  const isOwnMessage = senderId === currentUserId;

                  return (
                    <div
                      key={message._id}
                      className={`message ${
                        isOwnMessage ? "own-message" : "received-message"
                      }`}
                    >
                      <p>{message.text}</p>
                      <small>
                        {new Date(message.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </small>
                    </div>
                  );
                })
              )}
            </div>
            {typingUser && (
              <TypingIndicator
                names={[getOtherUser(selectedConversation)?.name || "User"]}
              />
            )}

            <form className="chat-input" onSubmit={sendMessage}>
              <input
                type="text"
                value={text}
                onChange={handleTextChange}
                placeholder="Type a message..."
              />
              <button type="submit" disabled={!text.trim()}>
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="empty-chat">
            <h2>Your Messages</h2>
            <p>Select a user to start chatting.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Chat;
