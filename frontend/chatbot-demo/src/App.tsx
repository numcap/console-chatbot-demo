import "./App.css";
import {
	ShieldIcon,
	SendIcon,
	RobotFace,
	TypingDots,
	CloseIcon,
	MinimizeIcon,
} from "./Components";
import { useState, useRef, useEffect } from "react";

type Message = {
	role: "assistant" | "user";
	content: string;
};

const defaultMessages: Message[] = [
	{
		role: "assistant",
		content:
			"Good day. I'm Console Assist, your virtual CDP Console assistant. How may I help you today?",
	},
];

function App() {
	const [open, setOpen] = useState<boolean>(false);
	const [messages, setMessages] = useState<Message[]>(defaultMessages);
	const [input, setInput] = useState<string>("");
	const [streaming, setStreaming] = useState<boolean>(false);
	const bottomRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLTextAreaElement>(null);
	const textAreaRef = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);

	useEffect(() => {
		if (open) setTimeout(() => inputRef.current?.focus(), 300);
	}, [open]);

	const sendMessage = async () => {
		const text = input.trim();
		if (!text || streaming) return;
		setInput("");
		if (textAreaRef.current) {
			textAreaRef.current.style.height = "40px";
		}
		setMessages((prev) => [...prev, { role: "user", content: text }]);
		setStreaming(true);

		try {
			const res = await fetch("http://localhost:8000/api/chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify([...messages, { role: "user", content: text }]),
			});

			console.log([...messages, { role: "user", content: text }]);

			const reader = res.body.getReader();
			const decoder = new TextDecoder();
			let incomingMsg = "";
			setMessages((m) => [...m, { role: "assistant", content: "" }]);

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				incomingMsg += decoder.decode(value, { stream: true });
				setMessages((m) => {
					const updated = [...m];
					updated[updated.length - 1] = {
						role: "assistant",
						content: incomingMsg,
					};
					return updated;
				});
			}
		} catch (e) {
			console.error("error: ", e);
			setMessages((m) => [
				...m,
				{
					role: "assistant",
					content:
						"I'm sorry, I'm unable to connect at this time. Please try again shortly or call us at 1-800-472-6842.",
				},
			]);
		}
		setStreaming(false);
	};

	const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			sendMessage();
		}
	};

	const formatTime = () =>
		new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

	return (
		<div className='w-screen h-screen'>
			{/* ── Chat Window ── */}
			{open && (
				<div
					className='scotia-chat fixed bottom-24 right-6 flex flex-col rounded-xl overflow-hidden z-50'
					style={{
						width: 900,
						height: 900,
						background: "#0f0f0f",
						border: "1px solid #252525",
						boxShadow:
							"0 24px 64px rgba(0,0,0,0.85), 0 1px 0 rgba(236,17,26,0.07) inset",
					}}
				>
					{/* ── Header ── */}
					<div
						className='flex flex-col gap-3 px-4 py-3.5'
						style={{ background: "#161616", borderBottom: "1px solid #252525" }}
					>
						<div className='flex items-center gap-3'>
							{/* Avatar with badge */}
							<div className='relative shrink-0'>
								<div
									className='w-10 h-10 rounded-xl flex items-center justify-center'
									style={{ background: "#1a1a1a", border: "1px solid #2a2a2a" }}
								>
									<RobotFace size={26} thinking={streaming} open={true} />
								</div>
								<div
									className='absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center'
									style={{
										background: "#EC111A",
										border: "2px solid #161616",
									}}
								>
									<span
										className='text-white font-bold'
										style={{ fontSize: 9, lineHeight: 1 }}
									>
										S
									</span>
								</div>
							</div>

							<div className='flex-1 min-w-0'>
								<p className='text-sm font-semibold text-white tracking-wide'>
									Scotia Assist
								</p>
								<div className='flex items-center gap-1.5 mt-0.5'>
									<span
										className='w-1.5 h-1.5 rounded-full shrink-0'
										style={{
											background: streaming ? "#f59e0b" : "#22c55e",
											boxShadow: streaming
												? "0 0 5px #f59e0b"
												: "0 0 5px #22c55e",
										}}
									/>
									<span
										className='font-semibold tracking-widest uppercase'
										style={{ fontSize: "0.6rem", color: "#666" }}
									>
										{streaming ? "Processing" : "Online"}
									</span>
								</div>
							</div>

							<div className='flex items-center gap-1'>
								<button
									className='chat-ctrl-btn w-7 h-7 rounded-md flex items-center justify-center'
									onClick={() => setOpen(false)}
									aria-label='Minimize'
								>
									<MinimizeIcon />
								</button>
								<button
									className='chat-ctrl-btn w-7 h-7 rounded-md flex items-center justify-center'
									onClick={() => {
										setMessages(defaultMessages);
										setOpen(false);
									}}
									aria-label='Close'
								>
									<CloseIcon />
								</button>
							</div>
						</div>

						{/* Secure badge */}
						<div className='secure-badge flex items-center gap-1.5 px-2.5 py-1.5 rounded-md w-fit'>
							<ShieldIcon />
							<span
								className='font-semibold tracking-widest uppercase'
								style={{ fontSize: "0.58rem", color: "#4ade80" }}
							>
								256-bit SSL Encrypted
							</span>
						</div>
					</div>

					{/* ── Messages ── */}
					<div
						className='scotia-scroll flex-1 overflow-y-auto flex flex-col gap-3 px-3.5 py-4'
						style={{ minHeight: 300, maxHeight: 800, background: "#0f0f0f" }}
					>
						{messages.map((msg, i) => (
							<div
								key={i}
								className='scotia-msg flex flex-col gap-1'
								style={{
									alignItems: msg.role === "user" ? "flex-end" : "flex-start",
								}}
							>
								{msg.role === "assistant" && (
									<div className='flex items-center gap-2 pl-0.5'>
										<div
											className='w-5 h-5 rounded-full flex items-center justify-center shrink-0'
											style={{ background: "#EC111A" }}
										>
											<span
												className='text-white font-bold'
												style={{ fontSize: 8 }}
											>
												S
											</span>
										</div>
										<span
											className='font-semibold uppercase tracking-widest'
											style={{ fontSize: "0.58rem", color: "#555" }}
										>
											Scotia Assist
										</span>
									</div>
								)}

								<div
									className='max-w-xl text-sm leading-relaxed px-3.5 py-2.5'
									style={{
										marginLeft: msg.role === "assistant" ? 28 : 0,
										background: msg.role === "user" ? "#EC111A" : "#1a1a1a",
										border: msg.role === "user" ? "none" : "1px solid #272727",
										color: msg.role === "user" ? "#fff" : "#b8b8b8",
										borderRadius:
											msg.role === "user"
												? "12px 12px 3px 12px"
												: "12px 12px 12px 3px",
										whiteSpace: "pre-wrap",
										wordBreak: "break-word",
									}}
								>
									{msg.content === "" && msg.role === "assistant" ? (
										<TypingDots />
									) : (
										msg.content
									)}
								</div>

								<span
									style={{
										fontSize: "0.58rem",
										color: "#2e2e2e",
										paddingLeft: msg.role === "assistant" ? 30 : 0,
									}}
								>
									{formatTime()}
								</span>
							</div>
						))}
						<div ref={bottomRef} />
					</div>

					{/* ── Input ── */}
					<div
						className='px-3 pb-3 pt-2.5'
						style={{ background: "#141414", borderTop: "1px solid #252525" }}
					>
						<div
							className='chat-input-wrap flex items-end gap-2 px-3 py-1.5 rounded-xl'
							onFocusCapture={(e) =>
								(e.currentTarget.style.borderColor = "#EC111A")
							}
							onBlurCapture={(e) =>
								(e.currentTarget.style.borderColor = "#272727")
							}
						>
							<textarea
								ref={(el) => {
									(
										inputRef as React.MutableRefObject<HTMLTextAreaElement | null>
									).current = el;
									(
										textAreaRef as React.MutableRefObject<HTMLTextAreaElement | null>
									).current = el;
								}}
								className='scotia-ta flex-1 bg-transparent border-none outline-none text-sm leading-relaxed resize-none overflow-hidden'
								value={input}
								rows={1}
								onChange={(e) => {
									setInput(e.target.value);
									e.target.style.height = "40px";
									e.target.style.height =
										Math.min(e.target.scrollHeight, 96) + "px";
								}}
								onKeyDown={handleKey}
								placeholder='Type your message…'
								disabled={streaming}
								style={{ minHeight: 40, color: "#e0e0e0", paddingTop: 9 }}
							/>
							<button
								className={`chat-send-btn flex items-center justify-center rounded-lg shrink-0 ${!streaming && input.trim() ? "active" : ""}`}
								onClick={sendMessage}
								disabled={streaming || !input.trim()}
								style={{
									width: 34,
									height: 34,
									background: streaming || !input.trim() ? "#222" : "#EC111A",
									color: streaming || !input.trim() ? "#3a3a3a" : "#fff",
									cursor:
										streaming || !input.trim() ? "not-allowed" : "pointer",
								}}
							>
								<SendIcon />
							</button>
						</div>

						<p className='chat-disclaimer text-center mt-2'>
							Never share your PIN, password, or one-time passcodes
						</p>
					</div>
				</div>
			)}

			{/* ── Robot Toggle Button ── */}
			<button
				onClick={() => setOpen((o) => !o)}
				title='Chat with Scotia Assist'
				className={`chat-toggle-btn fixed bottom-6 right-6 w-16 h-16 rounded-2xl flex items-center justify-center z-50 ${!open ? "pulsing" : "open"}`}
				onMouseOver={(e) => {
					if (!open)
						(e.currentTarget as HTMLButtonElement).style.transform =
							"scale(1.08) translateY(-2px)";
				}}
				onMouseOut={(e) => {
					if (!open)
						(e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
				}}
			>
				<RobotFace size={32} thinking={streaming} open={open} />

				{!open && (
					<span className='online-dot absolute top-2.5 right-2.5 w-2 h-2 rounded-full' />
				)}
			</button>
		</div>
	);
}

export default App;
