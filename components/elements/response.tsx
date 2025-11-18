"use client";

import { type ComponentProps, memo, useEffect, useRef, useState } from "react";
import { Streamdown } from "streamdown";
import { cn } from "@/lib/utils";

type ResponseProps = ComponentProps<typeof Streamdown> & {
  isStreaming?: boolean;
};

export const Response = memo(
  ({ className, children, isStreaming, ...props }: ResponseProps) => {
    const [displayText, setDisplayText] = useState<string>(children as string);
    const [cursorVisible, setCursorVisible] = useState<boolean>(false);
    const previousTextRef = useRef<string>("");

    useEffect(() => {
      const text = children as string;
      if (text === previousTextRef.current) return;

      previousTextRef.current = text;

      // Only animate if we're adding content (not replacing entire text)
      if (isStreaming && text.startsWith(displayText)) {
        const newText = text.slice(displayText.length);
        let index = 0;

        const interval = setInterval(() => {
          if (index < newText.length) {
            setDisplayText((prev) => prev + newText[index]);
            index++;
          } else {
            clearInterval(interval);
          }
        }, 10); // Adjust speed as needed

        return () => clearInterval(interval);
      }

      setDisplayText(text);
    }, [children, isStreaming, displayText]);

    // Blinking cursor effect
    useEffect(() => {
      if (!isStreaming) {
        setCursorVisible(false);
        return;
      }

      const cursorInterval = setInterval(() => {
        setCursorVisible((prev) => !prev);
      }, 500);

      return () => clearInterval(cursorInterval);
    }, [isStreaming]);

    return (
      <div className="relative">
        <Streamdown
          className={cn(
            "size-full [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_code]:whitespace-pre-wrap [&_code]:break-words [&_pre]:max-w-full [&_pre]:overflow-x-auto",
            className
          )}
          {...props}
        >
          {displayText}
        </Streamdown>
        {isStreaming && cursorVisible && (
          <span className="inline-block w-1 h-4 bg-foreground animate-pulse ml-0.5 align-text-bottom" />
        )}
      </div>
    );
  },
  (prevProps, nextProps) => prevProps.children === nextProps.children && prevProps.isStreaming === nextProps.isStreaming
);

Response.displayName = "Response";
