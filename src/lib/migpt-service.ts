import type { MiGPTConfig, ServiceStatus } from "@/types/config";

// In-memory state for the running service
let serviceStatus: ServiceStatus = {
  running: false,
  logs: [],
};

let stopFn: (() => void) | null = null;
let autoStarted = false;

/**
 * Auto-start from environment variables if configured.
 * This allows the service to start automatically on Render/Fly.io
 * without needing to click the button in the UI.
 */
export function tryAutoStart() {
  if (autoStarted) return;
  autoStarted = true;

  const userId = process.env.MI_USER_ID;
  const password = process.env.MI_PASSWORD;
  const passToken = process.env.MI_PASS_TOKEN;
  const did = process.env.MI_DID;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!userId || !did || !apiKey || (!password && !passToken)) return;

  const config: MiGPTConfig = {
    speaker: {
      userId,
      password: password || "",
      passToken: passToken || "",
      did,
    },
    openai: {
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash-preview-05-20",
      baseURL: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai",
      apiKey,
    },
    prompt: {
      system: process.env.SYSTEM_PROMPT || "你是一个智能助手，请根据用户的问题给出简洁的回答。回答尽量简短，适合语音播报。",
    },
    context: {
      historyMaxLength: Number(process.env.HISTORY_MAX_LENGTH) || 10,
    },
    callAIKeywords: (process.env.CALL_AI_KEYWORDS || "请,你").split(",").map((s) => s.trim()),
  };

  addLog("检测到环境变量配置，自动启动服务...");
  startService(config);
}

function addLog(msg: string) {
  const ts = new Date().toLocaleTimeString("zh-CN");
  serviceStatus.logs.push(`[${ts}] ${msg}`);
  // Keep last 200 logs
  if (serviceStatus.logs.length > 200) {
    serviceStatus.logs = serviceStatus.logs.slice(-200);
  }
}

export function getStatus(): ServiceStatus {
  return { ...serviceStatus };
}

export async function startService(config: MiGPTConfig): Promise<ServiceStatus> {
  if (serviceStatus.running) {
    return serviceStatus;
  }

  try {
    addLog("正在启动 MiGPT 服务...");
    addLog(`音箱设备: ${config.speaker.did}`);
    addLog(`模型: ${config.openai.model}`);
    addLog(`API 地址: ${config.openai.baseURL}`);

    const { MiGPT } = await import("@mi-gpt/next");

    stopFn = () => {
      retryEnabled = false;
    };

    serviceStatus.running = true;
    serviceStatus.startedAt = new Date().toISOString();
    serviceStatus.error = undefined;

    let retryEnabled = true;
    let retryCount = 0;
    const MAX_RETRIES = 5;
    const RETRY_DELAY = 30_000; // 30 seconds

    const launchMiGPT = () => {
      MiGPT.start({
        speaker: {
          userId: config.speaker.userId,
          password: config.speaker.password,
          ...(config.speaker.passToken ? { passToken: config.speaker.passToken } : {}),
          did: config.speaker.did,
        },
        openai: {
          model: config.openai.model,
          baseURL: config.openai.baseURL,
          apiKey: config.openai.apiKey,
        },
        prompt: {
          system: config.prompt.system,
        },
        context: {
          historyMaxLength: config.context.historyMaxLength,
        },
        callAIKeywords: config.callAIKeywords,
        async onMessage(_engine, { text }) {
          addLog(`收到消息: ${text}`);
          return undefined as never;
        },
      })
        .then(() => {
          addLog("MiGPT 服务已停止");
          serviceStatus.running = false;
        })
        .catch((err: Error) => {
          retryCount++;
          addLog(`服务异常 (${retryCount}/${MAX_RETRIES}): ${err.message}`);
          serviceStatus.error = err.message;

          if (retryEnabled && retryCount < MAX_RETRIES) {
            addLog(`将在 ${RETRY_DELAY / 1000} 秒后重试...`);
            setTimeout(launchMiGPT, RETRY_DELAY);
          } else {
            addLog("已达最大重试次数，服务停止。请检查配置后重新启动。");
            serviceStatus.running = false;
          }
        });
    };

    launchMiGPT();
    addLog("MiGPT 服务启动成功");
    return serviceStatus;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    addLog(`启动失败: ${msg}`);
    serviceStatus.running = false;
    serviceStatus.error = msg;
    return serviceStatus;
  }
}

export function stopService(): ServiceStatus {
  if (stopFn) {
    stopFn();
    stopFn = null;
  }
  serviceStatus.running = false;
  addLog("服务已手动停止");
  return serviceStatus;
}
