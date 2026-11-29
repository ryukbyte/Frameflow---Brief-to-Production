
import { useEffect, useState } from "react";
import { getMessages, sendMessage } from "../services/messageService";
import { generateAIResponse } from "../services/aiService";
import { useAuth } from "../context/AuthContext";
import "../styles/dashboard.css";

const ProjectMessages = ({ projectId }) => {
    const { user } = useAuth();

    const [messages, setMessages] = useState([]);
    const [content, setContent] = useState("");
    const [visibility, setVisibility] = useState("Everyone");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    // AI states
    const [provider, setProvider] = useState("gemini");
    const [task, setTask] = useState("improve");
    const [aiLoading, setAiLoading] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState("");
    const [aiError, setAiError] = useState("");

    const loadMessages = async () => {
        try {
            const data = await getMessages(projectId);
            setMessages(data.messages || data);
        } catch (err) {
            setError(err.response?.data?.message || "Could not load messages");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMessages();
    }, [projectId]);

    const handleSend = async (e) => {
        e.preventDefault();

        if (!content.trim()) return;

        setSending(true);
        setError("");

        try {
            await sendMessage(projectId, content.trim(), visibility);
            setContent("");
            await loadMessages();
        } catch (err) {
            setError(err.response?.data?.message || "Could not send message");
        } finally {
            setSending(false);
        }
    };

    // Generate AI suggestion
    const handleAI = async () => {
        setAiLoading(true);
        setAiError("");
        setAiSuggestion("");

        try {
            const conversation = messages
                .map((message) =>
                    `${message.sender?.name || "Member"}: ${message.content}`
                )
                .join("\n");

            const response = await generateAIResponse(
                provider,
                task,
                content.trim(),
                conversation
            );

            setAiSuggestion(response.suggestion);
        } catch (err) {
            setAiError(
                err.response?.data?.message || "AI assistant could not respond"
            );
        } finally {
            setAiLoading(false);
        }
    };

    return (
        <section className="ff-glass mt-7 rounded-2xl p-5">

            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
                <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-[#C4C4C4]">
                        Communication
                    </p>
                    <h4 className="mt-2 text-lg font-medium">
                        Project Messages
                    </h4>
                </div>

                <button
                    onClick={loadMessages}
                    className="ff-metal-btn ff-metal-btn--dark px-4! py-2!"
                >
                    ↻ Refresh
                </button>
            </div>

            {error && (
                <p className="mb-4 rounded-xl border border-white/25 bg-white/[0.06] p-3 text-xs text-white">
                    {error}
                </p>
            )}

            {/* Messages */}
            <div className="mb-5 max-h-72 space-y-3 overflow-y-auto pr-2">
                {loading ? (
                    <p className="py-6 text-center text-sm text-[#E4E4E4]/40">
                        Loading messages...
                    </p>
                ) : messages.length === 0 ? (
                    <p className="py-6 text-center text-sm text-[#E4E4E4]/40">
                        No messages yet. Start the conversation.
                    </p>
                ) : (
                    messages.map((message) => (
                        <div
                            key={message._id}
                            className={`rounded-xl border p-4 ${message.sender?._id === user?._id ||
                                message.sender?._id === user?.id
                                ? "border-[#C4C4C4]/20 bg-[#C4C4C4]/[0.06]"
                                : "border-[#E4E4E4]/10 bg-[#212121]/50"
                                }`}
                        >
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span className="text-sm font-medium text-[#E4E4E4]">
                                        {message.sender?.name || "Workspace Member"}
                                    </span>

                                    <span className="ml-2 text-[10px] uppercase tracking-wider text-[#C4C4C4]/70">
                                        {message.sender?.role || ""}
                                    </span>
                                </div>

                                <span className="text-[10px] text-[#E4E4E4]/35">
                                    {message.createdAt
                                        ? new Date(message.createdAt).toLocaleString()
                                        : ""}
                                </span>
                            </div>

                            <p className="whitespace-pre-wrap text-sm leading-6 text-[#E4E4E4]/75">
                                {message.content}
                            </p>

                            {message.visibility === "Internal" && (
                                <span className="mt-3 inline-block rounded-full border border-[#B8B8B8]/25 bg-[#B8B8B8]/[0.07] px-3 py-1 text-[10px] text-[#B8B8B8]">
                                    Internal
                                </span>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* AI Assistant */}
            <div className="ff-glass-soft mb-5 rounded-2xl p-5">

                <div className="mb-4">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-[#B8B8B8]">
                        FRAMEFLOW AI
                    </p>
                    <h4 className="mt-2 text-base font-medium text-[#E4E4E4]">
                        Communication Assistant
                    </h4>
                    <p className="mt-1 text-xs text-[#E4E4E4]/40">
                        Your AI writing partner. Review suggestions before sending.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">

                    <div>
                        <label className="mb-2 block text-xs text-[#E4E4E4]/50">
                            AI Provider
                        </label>

                        <select
                            value={provider}
                            onChange={(e) => setProvider(e.target.value)}
                            className="w-full rounded-xl border border-[#E4E4E4]/15 bg-[#050505] px-4 py-3 text-sm text-[#E4E4E4] outline-none focus:border-[#B8B8B8]/50"
                        >
                            <option value="gemini">Google Gemini</option>
                            <option value="nemotron">NVIDIA Nemotron</option>
                            <option value="grok">Grok</option>
                            <option value="sambanova">SambaNova (GLM-5.3)</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-xs text-[#E4E4E4]/50">
                            What should AI do?
                        </label>

                        <select
                            value={task}
                            onChange={(e) => setTask(e.target.value)}
                            className="w-full rounded-xl border border-[#E4E4E4]/15 bg-[#050505] px-4 py-3 text-sm text-[#E4E4E4] outline-none focus:border-[#B8B8B8]/50"
                        >
                            <option value="improve">Improve my message</option>
                            <option value="draft">Draft a message</option>
                            <option value="summarize">Summarise conversation</option>
                            <option value="simplify">Simplify for client</option>
                            {user?.role === "Admin" && (
                                <option value="admin-update">
                                    Prepare project update
                                </option>
                            )}
                        </select>
                    </div>

                </div>

                <button
                    type="button"
                    onClick={handleAI}
                    disabled={aiLoading || (!content.trim() && messages.length === 0)}
                    className="ff-metal-btn ff-metal-btn--dark mt-4 w-full"
                >
                    {aiLoading ? "AI is thinking..." : "✦ Generate AI Suggestion"}
                </button>

                {aiError && (
                    <p className="mt-3 rounded-xl border border-white/25 bg-white/[0.06] p-3 text-xs text-white">
                        {aiError}
                    </p>
                )}

                {aiSuggestion && (
                    <div className="mt-4 rounded-xl border border-[#C4C4C4]/20 bg-[#050505]/70 p-4">

                        <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-[#C4C4C4]">
                            AI Suggestion
                        </p>

                        <p className="whitespace-pre-wrap text-sm leading-6 text-[#E4E4E4]/80">
                            {aiSuggestion}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-3">

                            <button
                                type="button"
                                onClick={() => {
                                    setContent(aiSuggestion);
                                    setAiSuggestion("");
                                }}
                                className="ff-metal-btn px-5! py-2!"
                            >
                                Use Suggestion
                            </button>

                            <button
                                type="button"
                                onClick={() => setAiSuggestion("")}
                                className="ff-metal-btn ff-metal-btn--dark px-5! py-2!"
                            >
                                Discard
                            </button>

                        </div>
                    </div>
                )}

            </div>

            {/* Send Message */}
            <form onSubmit={handleSend} className="space-y-3">

                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write a message..."
                    rows={3}
                    className="w-full resize-y rounded-xl border border-[#E4E4E4]/15 bg-[#212121]/50 p-4 text-sm text-[#E4E4E4] outline-none placeholder:text-[#E4E4E4]/25 focus:border-[#C4C4C4]/50"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">

                    {user?.role !== "Client" ? (
                        <select
                            value={visibility}
                            onChange={(e) => setVisibility(e.target.value)}
                            className="rounded-full border border-[#E4E4E4]/15 bg-[#050505] px-4 py-2 text-xs text-[#E4E4E4]/70 outline-none"
                        >
                            <option value="Everyone">Everyone</option>
                            <option value="Internal">Internal only</option>
                        </select>
                    ) : (
                        <span className="text-xs text-[#E4E4E4]/35">
                            Visible to the project team
                        </span>
                    )}

                    <button
                        type="submit"
                        disabled={sending || !content.trim()}
                        className="ff-metal-btn"
                    >
                        {sending ? "Sending..." : "Send Message →"}
                    </button>

                </div>
            </form>

        </section>
    );
};

export default ProjectMessages;
