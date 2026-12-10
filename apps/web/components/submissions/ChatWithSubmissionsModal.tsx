import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Bot, Send, User, Loader2 } from "lucide-react";
import { cn } from "~/lib/utils";
import { useChatWithSubmissions } from "~/hooks/api/ai";

interface ChatWithSubmissionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formId: string;
}

const SUGGESTIONS = [
  "What are the top 3 complaints?",
  "Who are the highest scoring leads?",
  "Summarize feedback about pricing",
  "What features did people request most?",
];

export function ChatWithSubmissionsModal({ open, onOpenChange, formId }: ChatWithSubmissionsModalProps) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { mutate: sendMessage, isPending } = useChatWithSubmissions();

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: "Hello! I've analyzed all the submissions for this form. What would you like to know about them?",
        },
      ]);
    }
  }, [open, messages.length]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isPending]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");

    sendMessage(
      { formId, question: text },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: data.answer },
          ]);
        },
        onError: () => {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: "Sorry, I encountered an error while processing your request. Please try again." },
          ]);
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-[#0D0F10] border-white/10 text-[#F1EFEA] p-0 overflow-hidden flex flex-col h-[80vh]">
        <DialogHeader className="p-4 border-b border-white/10 bg-[#131618]">
          <DialogTitle className="flex items-center gap-2">
            <div className="bg-indigo-500/10 p-1.5 rounded-md">
              <Bot className="h-5 w-5 text-indigo-400" />
            </div>
            Ask AI about these responses
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0D0F10]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={cn(
                "flex gap-3 max-w-[85%]",
                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                  msg.role === "user" ? "bg-emerald-500/20 text-emerald-400" : "bg-indigo-500/20 text-indigo-400"
                )}
              >
                {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div
                className={cn(
                  "rounded-2xl px-4 py-2.5 text-sm",
                  msg.role === "user"
                    ? "bg-[#1A1E21] text-[#F1EFEA] rounded-tr-sm"
                    : "bg-[#131618] border border-white/5 text-[#9A9D96] rounded-tl-sm"
                )}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {isPending && (
            <div className="flex gap-3 max-w-[85%] mr-auto">
              <div className="h-8 w-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-[#131618] border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                <div className="h-1.5 w-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="h-1.5 w-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="h-1.5 w-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 bg-[#131618] border-t border-white/10">
          <div className="flex flex-wrap gap-2 mb-3">
            {SUGGESTIONS.map((suggestion, i) => (
              <button
                key={i}
                onClick={() => handleSend(suggestion)}
                disabled={isPending}
                className="text-xs bg-[#1A1E21] hover:bg-[#22272B] border border-white/5 text-[#9A9D96] hover:text-[#F1EFEA] rounded-full px-3 py-1.5 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about the submissions..."
              className="bg-[#0D0F10] border-white/10 text-[#F1EFEA] focus-visible:ring-indigo-500/50"
              disabled={isPending}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isPending}
              className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
