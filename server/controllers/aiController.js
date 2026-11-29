
const generateAIResponse = async (req, res) => {
    try {
        const { provider, task, text, context } = req.body;

        const allowedProviders = ["gemini", "nemotron", "grok", "sambanova"];

        const allowedTasks = [
            "draft",
            "improve",
            "summarize",
            "simplify",
            "admin-update",
        ];

        if (!allowedProviders.includes(provider)) {
            return res.status(400).json({
                message: "Invalid AI provider",
            });
        }

        if (!allowedTasks.includes(task)) {
            return res.status(400).json({
                message: "Invalid AI task",
            });
        }

        if (!text?.trim() && !context?.trim()) {
            return res.status(400).json({
                message: "Please provide text or conversation context",
            });
        }

        const prompts = {
            draft: "Draft a clear, professional project message based on the user's input.",
            improve: "Improve the user's message. Keep its original meaning but make it clearer and more professional.",
            summarize: "Summarize the project conversation into concise, useful bullet points.",
            simplify: "Rewrite the technical information in simple language that a client can easily understand.",
            "admin-update": "Prepare a professional project status update for the Admin to review and send.",
        };

        const prompt = `
You are Frameflow's communication assistant.

The current user role is: ${req.user.role}

Task: ${prompts[task]}

User input:
${text || ""}

Conversation or project context:
${context || ""}

Rules:
- Be concise and professional.
- Do not invent project information.
- Preserve important details.
- Never send messages automatically.
- Return only the suggested text.
`;

        let result = "";

        // GOOGLE GEMINI
        if (provider === "gemini") {
            if (!process.env.GEMINI_API_KEY) {
                throw new Error("Gemini API key is missing");
            }

            const response = await fetch(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-goog-api-key": process.env.GEMINI_API_KEY,
                    },
                    body: JSON.stringify({
                        model: "gemini-3.8-flash",
                        input: prompt,
                    }),
                    signal: AbortSignal.timeout(30000),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error?.message || "Gemini request failed"
                );
            }

            result = data.steps
                ?.filter((step) => step.type === "model_output")
                .flatMap((step) => step.content || [])
                .filter((item) => item.type === "text")
                .map((item) => item.text)
                .join("\n") || "";
        }

        // NVIDIA NEMOTRON
        if (provider === "nemotron") {
            if (!process.env.NVIDIA_API_KEY) {
                throw new Error("NVIDIA API key is missing");
            }

            const response = await fetch(
                "https://integrate.api.nvidia.com/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: "nvidia/nemotron-3.5-lightning-30b-a3b",
                        messages: [
                            {
                                role: "system",
                                content: "You are Frameflow's professional communication assistant.",
                            },
                            {
                                role: "user",
                                content: prompt,
                            },
                        ],
                        max_tokens: 1200,
                        stream: false,
                        chat_template_kwargs: {
                            enable_thinking: false,
                        },
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.error?.message ||
                    "NVIDIA Nemotron request failed"
                );
            }

            result = data.choices?.[0]?.message?.content || "";
        }

        // XAI GROK
        if (provider === "grok") {
            if (!process.env.XAI_API_KEY) {
                throw new Error("Grok API key is missing");
            }

            const response = await fetch(
                "https://api.x.ai/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${process.env.XAI_API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: "grok-4.7",
                        messages: [
                            {
                                role: "system",
                                content: "You are Frameflow's professional communication assistant.",
                            },
                            {
                                role: "user",
                                content: prompt,
                            },
                        ],
                        max_tokens: 1200,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error?.message || "Grok request failed"
                );
            }

            result = data.choices?.[0]?.message?.content || "";
        }

        // SAMBANOVA
        if (provider === "sambanova") {
            if (!process.env.SAMBANOVA_API_KEY) {
                throw new Error("SambaNova API key is missing");
            }

            const response = await fetch(
                "https://api.sambanova.ai/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${process.env.SAMBANOVA_API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: "gpt-oss-120b",
                        messages: [
                            {
                                role: "system",
                                content: "You are Frameflow's professional communication assistant.",
                            },
                            {
                                role: "user",
                                content: prompt,
                            },
                        ],
                        max_tokens: 1200,
                        stream: false,
                        chat_template_kwargs: {
                            enable_thinking: false,
                        },
                    }),
                    signal: AbortSignal.timeout(30000),
                }
            );
            // No additional code needed here for now.

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error?.message || "SambaNova request failed"
                );
            }

            result = data.choices?.[0]?.message?.content || "";
        }


        if (typeof result !== "string" || !result.trim()) {
            throw new Error(
                `${provider} returned an empty response. Please try again.`
            );
        }

        return res.status(200).json({
            provider,
            suggestion: result.trim(),
        });

    } catch (error) {
        console.error("AI Assistant Error:", error.message);

        const status = error.name === "TimeoutError" ||
            error.name === "AbortError" ? 504 : 500;

        return res.status(status).json({
            message: status === 504
                ? "The AI provider took too long to respond. Please try again."
                : error.message || "AI assistant failed",
        });
    }
};

module.exports = { generateAIResponse };
