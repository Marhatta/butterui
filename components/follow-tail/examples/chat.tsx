"use client";

import { useState } from "react";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";

type Message = { id: number; from: "me" | "them"; text: string };

const FIRST: Message[] = [
  { id: 1, from: "them", text: "Are we still on for Friday?" },
  { id: 2, from: "me", text: "Yes! I booked a table for four at seven." },
  { id: 3, from: "them", text: "Great. Is it the place by the river?" },
  { id: 4, from: "me", text: "That's the one. They have a new menu." },
  { id: 5, from: "them", text: "I'll tell Sam. Should we bring anything?" },
];

const OLDER = [
  "Long time no see!",
  "I know, it's been months.",
  "We should have dinner soon.",
  "Friday next week?",
  "Works for me.",
];

const NEWS = [
  "Sam says yes!",
  "And asks if there's parking.",
  "I think there is, behind the bridge.",
  "Bring a jacket, it gets cold there.",
  "Oh, and it's Sam's birthday on Saturday.",
  "Should we get a cake?",
  "Chocolate, I think.",
  "I'll call them tomorrow.",
];

const buttonStyles =
  "min-h-11 cursor-pointer px-2 text-butterui-muted hover:text-butterui-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2";

/** Rows can be any component, as long as it renders one outer element. */
function ChatMessage({ message }: { message: Message }) {
  const mine = message.from === "me";

  return (
    <p
      className={`max-w-[80%] rounded-2xl px-3 py-2 ${
        mine
          ? "self-end bg-butterui-primary text-butterui-primary-foreground"
          : "self-start bg-butterui-raised"
      }`}
    >
      <span className="sr-only">{mine ? "You: " : "Alex: "}</span>
      {message.text}
    </p>
  );
}

/** A chat where sending always goes to the end, and older messages load above. */
export default function FollowTailChat() {
  const [messages, setMessages] = useState(FIRST);
  const [following, setFollowing] = useState(true);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);

  function add(from: Message["from"], words: string) {
    setMessages((all) => [
      ...all,
      { id: (all[all.length - 1]?.id ?? 0) + 1, from, text: words },
    ]);
  }

  function send() {
    if (!text.trim()) return;
    add("me", text);
    setText("");
    // People expect to see what they sent, even if they had scrolled up.
    setFollowing(true);
    reply(["Sounds good to me."]);
  }

  /** Stands in for the other person, who types for a moment first. */
  function reply(answers: string[]) {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      for (const answer of answers) add("them", answer);
    }, 1500);
  }

  function loadOlder() {
    setMessages((all) => {
      const first = all[0]?.id ?? 0;
      const older = OLDER.map((words, index): Message => {
        const from = index % 2 ? "me" : "them";
        return { id: first - OLDER.length + index, from, text: words };
      });
      return [...older, ...all];
    });
  }

  return (
    <div className="flex h-96 w-full max-w-sm flex-col overflow-hidden rounded-xl border border-butterui-border bg-butterui-surface text-butterui-foreground text-sm">
      <div className="flex justify-between border-butterui-border border-b px-2">
        <button type="button" onClick={loadOlder} className={buttonStyles}>
          Load older
        </button>
        <button
          type="button"
          onClick={() => reply(NEWS)}
          className={buttonStyles}
        >
          Get 8 messages
        </button>
      </div>
      <FollowTail
        aria-label="Messages with Alex"
        className="flex-1 bg-butterui-surface"
        following={following}
        onFollowingChange={setFollowing}
        divider
      >
        <FollowTailContent className="flex flex-col gap-2 p-4">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {typing && (
            <p data-skip-count className="text-butterui-muted">
              Alex is typing…
            </p>
          )}
        </FollowTailContent>
      </FollowTail>
      <form
        className="flex gap-2 border-butterui-border border-t p-2"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <input
          aria-label="Message"
          placeholder="Message"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="min-h-11 min-w-0 flex-1 rounded-(--butterui-radius) px-2 placeholder:text-butterui-muted focus-visible:outline-2 focus-visible:outline-butterui-ring pointer-coarse:text-base"
        />
        <button
          type="submit"
          className="min-h-11 cursor-pointer rounded-(--butterui-radius) bg-butterui-primary px-4 font-medium text-butterui-primary-foreground focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
        >
          Send
        </button>
      </form>
    </div>
  );
}
