"use client";

import { useState, useEffect, useCallback } from "react";
import type { MiGPTConfig, ServiceStatus } from "@/types/config";

const DEFAULT_CONFIG: MiGPTConfig = {
  speaker: {
    userId: "",
    password: "",
    passToken: "",
    did: "",
  },
  openai: {
    model: "gemini-2.5-flash-preview-05-20",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    apiKey: "",
  },
  prompt: {
    system: "你是一个智能助手，请根据用户的问题给出简洁的回答。回答尽量简短，适合语音播报。",
  },
  context: {
    historyMaxLength: 10,
  },
  callAIKeywords: ["请", "你"],
};

const STORAGE_KEY = "migpt-config";

export default function Home() {
  const [config, setConfig] = useState<MiGPTConfig>(DEFAULT_CONFIG);
  const [status, setStatus] = useState<ServiceStatus>({ running: false, logs: [] });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"speaker" | "ai" | "advanced">("speaker");
  const [keywordsText, setKeywordsText] = useState("请, 你");

  // Load config from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MiGPTConfig;
        setConfig(parsed);
        setKeywordsText(parsed.callAIKeywords.join(", "));
      }
    } catch {}
  }, []);

  // Save config to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {}
  }, [config]);

  // Poll status
  useEffect(() => {
    if (!status.running) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/status");
        const data = await res.json();
        setStatus(data);
      } catch {}
    }, 3000);
    return () => clearInterval(interval);
  }, [status.running]);

  const handleStart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        setStatus(data);
      }
    } catch (err) {
      alert("启动失败: " + String(err));
    } finally {
      setLoading(false);
    }
  }, [config]);

  const handleStop = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stop", { method: "POST" });
      const data = await res.json();
      setStatus(data);
    } catch (err) {
      alert("停止失败: " + String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const updateSpeaker = (field: string, value: string) => {
    setConfig((prev) => ({ ...prev, speaker: { ...prev.speaker, [field]: value } }));
  };

  const updateOpenAI = (field: string, value: string) => {
    setConfig((prev) => ({ ...prev, openai: { ...prev.openai, [field]: value } }));
  };

  const tabClass = (tab: string) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      activeTab === tab
        ? "bg-blue-600 text-white"
        : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
    }`;

  const inputClass =
    "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all";

  const labelClass = "block text-sm font-medium text-gray-300 mb-1.5";

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          MiGPT-Next
        </h1>
        <p className="text-gray-400 mt-2">
          小米音箱 × Google Gemini — 让小爱音箱接入大模型
        </p>
      </div>

      {/* Status Banner */}
      <div
        className={`mb-6 p-4 rounded-xl border ${
          status.running
            ? "bg-green-950/50 border-green-800"
            : status.error
            ? "bg-red-950/50 border-red-800"
            : "bg-gray-900 border-gray-800"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full ${
                status.running ? "bg-green-400 animate-pulse" : "bg-gray-600"
              }`}
            />
            <span className="font-medium">
              {status.running
                ? "服务运行中"
                : status.error
                ? "服务异常"
                : "服务未启动"}
            </span>
          </div>
          {status.startedAt && (
            <span className="text-xs text-gray-500">
              启动于 {new Date(status.startedAt).toLocaleString("zh-CN")}
            </span>
          )}
        </div>
        {status.error && (
          <p className="text-red-400 text-sm mt-2">{status.error}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button className={tabClass("speaker")} onClick={() => setActiveTab("speaker")}>
          🔊 音箱配置
        </button>
        <button className={tabClass("ai")} onClick={() => setActiveTab("ai")}>
          🤖 AI 模型
        </button>
        <button className={tabClass("advanced")} onClick={() => setActiveTab("advanced")}>
          ⚙️ 高级选项
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
        {activeTab === "speaker" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">小米账号 & 音箱</h2>
            <div>
              <label className={labelClass}>小米 ID（数字）</label>
              <input
                type="text"
                className={inputClass}
                placeholder="在小米账号「个人信息」-「小米 ID」查看"
                value={config.speaker.userId}
                onChange={(e) => updateSpeaker("userId", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>登录密码</label>
              <input
                type="password"
                className={inputClass}
                placeholder="小米账号登录密码"
                value={config.speaker.password}
                onChange={(e) => updateSpeaker("password", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                passToken <span className="text-gray-500">（可选，登录失败时使用）</span>
              </label>
              <input
                type="password"
                className={inputClass}
                placeholder="获取方式见 GitHub Issues"
                value={config.speaker.passToken || ""}
                onChange={(e) => updateSpeaker("passToken", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>音箱名称</label>
              <input
                type="text"
                className={inputClass}
                placeholder="米家 App 中设置的设备名称，如：Xiaomi 智能音箱 Pro"
                value={config.speaker.did}
                onChange={(e) => updateSpeaker("did", e.target.value)}
              />
            </div>
          </div>
        )}

        {activeTab === "ai" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">Google Gemini 配置</h2>
            <div className="bg-blue-950/30 border border-blue-800/50 rounded-lg p-3 text-sm text-blue-300 mb-4">
              💡 已预填 Google Gemini 的 OpenAI 兼容接口地址，你只需要填入
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-blue-200 ml-1"
              >
                Google AI Studio 的 API Key
              </a>
            </div>
            <div>
              <label className={labelClass}>API Key</label>
              <input
                type="password"
                className={inputClass}
                placeholder="从 Google AI Studio 获取"
                value={config.openai.apiKey}
                onChange={(e) => updateOpenAI("apiKey", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>模型名称</label>
              <select
                className={inputClass}
                value={config.openai.model}
                onChange={(e) => updateOpenAI("model", e.target.value)}
              >
                <optgroup label="Gemini 2.5 系列">
                  <option value="gemini-2.5-flash-preview-05-20">gemini-2.5-flash-preview-05-20（推荐）</option>
                  <option value="gemini-2.5-pro-preview-05-06">gemini-2.5-pro-preview-05-06</option>
                </optgroup>
                <optgroup label="Gemini 2.0 系列">
                  <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                  <option value="gemini-2.0-flash-lite">gemini-2.0-flash-lite</option>
                </optgroup>
                <optgroup label="其他">
                  <option value="custom">自定义模型...</option>
                </optgroup>
              </select>
            </div>
            {config.openai.model === "custom" && (
              <div>
                <label className={labelClass}>自定义模型名称</label>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="输入模型名称"
                  onChange={(e) => updateOpenAI("model", e.target.value)}
                />
              </div>
            )}
            <div>
              <label className={labelClass}>API 地址（baseURL）</label>
              <input
                type="text"
                className={inputClass}
                value={config.openai.baseURL}
                onChange={(e) => updateOpenAI("baseURL", e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">
                默认为 Google Gemini 接口。也支持 OpenAI、DeepSeek 等兼容接口。
              </p>
            </div>
          </div>
        )}

        {activeTab === "advanced" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">高级选项</h2>
            <div>
              <label className={labelClass}>系统提示词</label>
              <textarea
                className={inputClass + " h-28 resize-y"}
                placeholder="设置 AI 的角色和行为..."
                value={config.prompt.system}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    prompt: { ...prev.prompt, system: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <label className={labelClass}>历史消息数</label>
              <input
                type="number"
                className={inputClass}
                min={0}
                max={50}
                value={config.context.historyMaxLength}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    context: { ...prev.context, historyMaxLength: Number(e.target.value) },
                  }))
                }
              />
              <p className="text-xs text-gray-500 mt-1">
                每次对话携带的历史消息数量，设为 0 关闭上下文
              </p>
            </div>
            <div>
              <label className={labelClass}>触发关键词</label>
              <input
                type="text"
                className={inputClass}
                placeholder="用逗号分隔，如：请, 你"
                value={keywordsText}
                onChange={(e) => {
                  setKeywordsText(e.target.value);
                  setConfig((prev) => ({
                    ...prev,
                    callAIKeywords: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  }));
                }}
              />
              <p className="text-xs text-gray-500 mt-1">
                只有以这些关键词开头的消息才会触发 AI 回复
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mb-6">
        {!status.running ? (
          <button
            onClick={handleStart}
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-3 rounded-xl transition-colors"
          >
            {loading ? "启动中..." : "🚀 启动服务"}
          </button>
        ) : (
          <button
            onClick={handleStop}
            disabled={loading}
            className="flex-1 bg-red-600 hover:bg-red-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-3 rounded-xl transition-colors"
          >
            {loading ? "停止中..." : "⏹ 停止服务"}
          </button>
        )}
      </div>

      {/* Logs */}
      {status.logs.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <h3 className="text-sm font-medium text-gray-400 mb-3">运行日志</h3>
          <div className="bg-black rounded-lg p-3 max-h-64 overflow-y-auto font-mono text-xs text-gray-400 space-y-1">
            {status.logs.map((log, i) => (
              <div key={i}>{log}</div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center text-xs text-gray-600 mt-8 pb-4">
        <p>
          基于{" "}
          <a
            href="https://github.com/idootop/migpt-next"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-gray-400 underline"
          >
            MiGPT-Next
          </a>{" "}
          构建 · 仅供个人学习研究使用
        </p>
      </footer>
    </main>
  );
}
