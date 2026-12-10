"use client"

import * as React from "react"
import { ArrowDown } from "lucide-react"

import { cn } from "~/lib/utils"

interface MessageScrollerContextValue {
  isAtBottom: boolean
  setIsAtBottom: React.Dispatch<React.SetStateAction<boolean>>
  autoScroll: boolean
  setAutoScroll: React.Dispatch<React.SetStateAction<boolean>>
  scrollToBottom: (behavior?: ScrollBehavior) => void
  scrollToEnd: (behavior?: ScrollBehavior) => void
  scrollToStart: (behavior?: ScrollBehavior) => void
  scrollToMessage: (messageId: string, behavior?: ScrollBehavior) => boolean
  viewportRef: React.RefObject<HTMLDivElement | null>
  threshold: number
  scrollPreviousItemPeek: number
  currentAnchorId: string | null
  visibleMessageIds: string[]
  scrollable: { start: boolean; end: boolean }
}

const MessageScrollerContext =
  React.createContext<MessageScrollerContextValue | null>(null)

export function useMessageScroller() {
  const context = React.useContext(MessageScrollerContext)
  if (!context) {
    throw new Error(
      "useMessageScroller must be used within a MessageScrollerProvider or MessageScroller"
    )
  }
  return {
    scrollToBottom: context.scrollToBottom,
    scrollToEnd: context.scrollToEnd,
    scrollToStart: context.scrollToStart,
    scrollToMessage: context.scrollToMessage,
    viewportRef: context.viewportRef,
    isAtBottom: context.isAtBottom,
    autoScroll: context.autoScroll,
  }
}

export function useMessageScrollerVisibility() {
  const context = React.useContext(MessageScrollerContext)
  if (!context) {
    throw new Error(
      "useMessageScrollerVisibility must be used within a MessageScrollerProvider"
    )
  }
  return {
    currentAnchorId: context.currentAnchorId,
    visibleMessageIds: context.visibleMessageIds,
  }
}

export function useMessageScrollerScrollable() {
  const context = React.useContext(MessageScrollerContext)
  if (!context) {
    throw new Error(
      "useMessageScrollerScrollable must be used within a MessageScrollerProvider"
    )
  }
  return context.scrollable
}

export interface MessageScrollerProviderProps {
  children?: React.ReactNode
  autoScroll?: boolean
  initialAutoScroll?: boolean
  defaultScrollPosition?: "start" | "end" | "last-anchor"
  scrollPreviousItemPeek?: number
  preserveScrollOnPrepend?: boolean
  threshold?: number
}

export function MessageScrollerProvider({
  children,
  autoScroll: autoScrollProp,
  initialAutoScroll = false,
  scrollPreviousItemPeek = 64,
  threshold = 40,
}: MessageScrollerProviderProps) {
  const [isAtBottom, setIsAtBottom] = React.useState(true)
  const [autoScroll, setAutoScroll] = React.useState(
    autoScrollProp ?? initialAutoScroll
  )
  const [currentAnchorId] = React.useState<string | null>(null)
  const [visibleMessageIds] = React.useState<string[]>([])
  const [scrollable] = React.useState({ start: false, end: false })

  const viewportRef = React.useRef<HTMLDivElement | null>(null)

  const scrollToBottom = React.useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const element = viewportRef.current
      if (element) {
        element.scrollTo({
          top: element.scrollHeight,
          behavior,
        })
      }
    },
    []
  )

  const scrollToEnd = React.useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      scrollToBottom(behavior)
    },
    [scrollToBottom]
  )

  const scrollToStart = React.useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      const element = viewportRef.current
      if (element) {
        element.scrollTo({
          top: 0,
          behavior,
        })
      }
    },
    []
  )

  const scrollToMessage = React.useCallback(
    (messageId: string, behavior: ScrollBehavior = "smooth"): boolean => {
      const element = viewportRef.current
      if (!element) return false

      const target = element.querySelector(`[data-message-id="${messageId}"]`)
      if (!target) return false

      target.scrollIntoView({ behavior, block: "start" })
      return true
    },
    []
  )

  const value = React.useMemo(
    () => ({
      isAtBottom,
      setIsAtBottom,
      autoScroll,
      setAutoScroll,
      scrollToBottom,
      scrollToEnd,
      scrollToStart,
      scrollToMessage,
      viewportRef,
      threshold,
      scrollPreviousItemPeek,
      currentAnchorId,
      visibleMessageIds,
      scrollable,
    }),
    [
      isAtBottom,
      autoScroll,
      scrollToBottom,
      scrollToEnd,
      scrollToStart,
      scrollToMessage,
      threshold,
      scrollPreviousItemPeek,
      currentAnchorId,
      visibleMessageIds,
      scrollable,
    ]
  )

  return (
    <MessageScrollerContext.Provider value={value}>
      {children}
    </MessageScrollerContext.Provider>
  )
}

export interface MessageScrollerProps extends React.ComponentProps<"div"> {
  autoScroll?: boolean
  defaultScrollPosition?: "start" | "end" | "last-anchor"
  scrollPreviousItemPeek?: number
  threshold?: number
}

export function MessageScroller({
  className,
  children,
  autoScroll = false,
  defaultScrollPosition = "last-anchor",
  scrollPreviousItemPeek = 64,
  threshold = 40,
  ...props
}: MessageScrollerProps) {
  const existingContext = React.useContext(MessageScrollerContext)

  if (existingContext) {
    return (
      <div
        data-slot="message-scroller"
        className={cn("relative flex flex-col min-h-0 w-full", className)}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    <MessageScrollerProvider
      autoScroll={autoScroll}
      defaultScrollPosition={defaultScrollPosition}
      scrollPreviousItemPeek={scrollPreviousItemPeek}
      threshold={threshold}
    >
      <div
        data-slot="message-scroller"
        className={cn("relative flex flex-col min-h-0 w-full", className)}
        {...props}
      >
        {children}
      </div>
    </MessageScrollerProvider>
  )
}

export interface MessageScrollerViewportProps
  extends React.ComponentProps<"div"> {
  smoothScroll?: boolean
}

export function MessageScrollerViewport({
  className,
  children,
  onScroll,
  smoothScroll = false,
  ...props
}: MessageScrollerViewportProps) {
  const {
    viewportRef,
    setIsAtBottom,
    autoScroll,
    setAutoScroll,
    threshold,
  } = React.useContext(MessageScrollerContext) ?? {
    viewportRef: { current: null },
    setIsAtBottom: () => {},
    autoScroll: false,
    setAutoScroll: () => {},
    threshold: 40,
  }

  const contentRef = React.useRef<HTMLDivElement | null>(null)

  const checkIsAtBottom = React.useCallback(() => {
    const el = viewportRef.current
    if (!el) return true
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    return distanceToBottom <= threshold
  }, [viewportRef, threshold])

  const handleScroll = React.useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      onScroll?.(e)
      const atBottom = checkIsAtBottom()
      setIsAtBottom(atBottom)
      if (atBottom) {
        setAutoScroll(true)
      } else {
        setAutoScroll(false)
      }
    },
    [checkIsAtBottom, onScroll, setAutoScroll, setIsAtBottom]
  )

  React.useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    const scrollToCurrentBottom = () => {
      if (autoScroll) {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: smoothScroll ? "smooth" : "instant",
        })
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      if (autoScroll) {
        scrollToCurrentBottom()
      } else {
        setIsAtBottom(checkIsAtBottom())
      }
    })

    resizeObserver.observe(el)
    if (contentRef.current) {
      resizeObserver.observe(contentRef.current)
    }

    const mutationObserver = new MutationObserver(() => {
      if (autoScroll) {
        requestAnimationFrame(() => {
          scrollToCurrentBottom()
        })
      } else {
        setIsAtBottom(checkIsAtBottom())
      }
    })

    mutationObserver.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    return () => {
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [autoScroll, checkIsAtBottom, setIsAtBottom, smoothScroll, viewportRef])

  return (
    <div
      ref={viewportRef}
      role="region"
      aria-label="Messages"
      tabIndex={0}
      data-slot="message-scroller-viewport"
      data-autoscrolling={autoScroll ? "true" : undefined}
      className={cn(
        "size-full min-h-0 flex-1 overflow-y-auto outline-none scrollbar-thin scrollbar-thumb-neutral-800",
        className
      )}
      onScroll={handleScroll}
      {...props}
    >
      <div ref={contentRef} className="flex min-h-full flex-col">
        {children}
      </div>
    </div>
  )
}

export interface MessageScrollerContentProps extends React.ComponentProps<"div"> {
  ariaBusy?: boolean
}

export function MessageScrollerContent({
  className,
  children,
  ariaBusy,
  ...props
}: MessageScrollerContentProps) {
  return (
    <div
      role="log"
      aria-relevant="additions"
      aria-busy={ariaBusy}
      data-slot="message-scroller-content"
      className={cn("flex min-w-0 flex-col gap-4 p-4", className)}
      {...props}
    >
      {children}
    </div>
  )
}

export interface MessageScrollerItemProps extends React.ComponentProps<"div"> {
  scrollAnchor?: boolean
  messageId?: string
}

export function MessageScrollerItem({
  className,
  scrollAnchor = false,
  messageId,
  children,
  style,
  ...props
}: MessageScrollerItemProps) {
  const itemRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (scrollAnchor && itemRef.current) {
      itemRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }
  }, [scrollAnchor])

  return (
    <div
      ref={itemRef}
      data-slot="message-scroller-item"
      data-message-id={messageId}
      data-scroll-anchor={scrollAnchor ? "" : undefined}
      className={cn("relative min-w-0 [content-visibility:auto] [contain-intrinsic-size:auto_80px]", className)}
      style={style}
      {...props}
    >
      {children}
    </div>
  )
}

export interface MessageScrollerButtonProps
  extends React.ComponentProps<"button"> {
  behavior?: ScrollBehavior
  showAlways?: boolean
}

export function MessageScrollerButton({
  className,
  onClick,
  behavior = "smooth",
  showAlways = false,
  children,
  ...props
}: MessageScrollerButtonProps) {
  const { isAtBottom, scrollToBottom, setAutoScroll } =
    React.useContext(MessageScrollerContext) ?? {
      isAtBottom: true,
      scrollToBottom: () => {},
      setAutoScroll: () => {},
    }

  const isVisible = showAlways || !isAtBottom

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    if (!e.defaultPrevented) {
      setAutoScroll(true)
      scrollToBottom(behavior)
    }
  }

  if (!isVisible && !showAlways) {
    return null
  }

  return (
    <button
      type="button"
      data-slot="message-scroller-button"
      data-active={isVisible ? "true" : "false"}
      inert={!isVisible && !showAlways ? true : undefined}
      tabIndex={isVisible ? 0 : -1}
      aria-label="Scroll to bottom"
      className={cn(
        "absolute right-4 bottom-4 z-10 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-md backdrop-blur-xs transition-all duration-200 hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 dark:border-border dark:bg-background/90",
        className
      )}
      onClick={handleClick}
      {...props}
    >
      {children ?? <ArrowDown className="size-4" />}
    </button>
  )
}

