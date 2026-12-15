Class(function InteractAI() {
  Inherit(this, Model);
  ((this.SPEECH_RECOGNITION = "interactai_speech_recognition"),
    (this.GPT_RESPONSE = "interactai_gpt_response"));
}, "static"),
InteractAI.Class(function Assistant(_props) {
  Inherit(this, Component);
  const _this = this,
    BACKEND_URL = "https://backend-dot-activetheory-v6.uc.r.appspot.com/api/assistant";
  var _thread_id = "",
    _slug = "",
    _project = "";
  async function getThread() {
    await (async function createThread() {
      let response = await post(`${BACKEND_URL}/createThread`),
        { id: id } = await response;
      _thread_id = id;
    })();
  }
  async function sendMessage(message) {
    (await _this.wait((_) => !AppState.get("InteractAIAssistant/isThinking")),
      AppState.set("InteractAIAssistant/isThinking", !0),
      _project && (message = `I'm looking at ${_project}. ` + message),
      await (async function createMessage(content) {
        _thread_id || (await getThread());
        let response = await post(
            `${BACKEND_URL}/createMessage`,
            { threadId: _thread_id, content: content },
            { headers: { "Content-Type": "application/json" } },
          ),
          { message: message } = await response;
        return message;
      })(message),
      await (async function createRun() {
        _thread_id || (await getThread());
        let response = await post(
            `${BACKEND_URL}/createRun`,
            { threadId: _thread_id },
            { headers: { "Content-Type": "application/json" } },
          ),
          { slug: slug } = await response;
        _slug = slug;
      })());
    let text = await (async function listMessage() {
      _thread_id || (await getThread());
      let response = await post(
          `${BACKEND_URL}/listMessage`,
          { threadId: _thread_id },
          { headers: { "Content-Type": "application/json" } },
        ),
        { text: text } = await response;
      return text;
    })();
    return (
      AppState.set("InteractAIAssistant/isThinking", !1),
      _slug && (AppState.set("CMSData/slug", { slug: _slug, message: text }, !0), (_slug = "")),
      text
    );
  }
  (AppState.set("InteractAIAssistant/isThinking", !1),
    (async function () {
      !(function addListeners() {
        AppState.bind("Work/project", (data) => {
          _project = data ? data.perma : "";
        });
      })();
    })(),
    (this.once = sendMessage),
    Dev.expose("sendMessage", sendMessage));
}),
InteractAI.Class(function GPT(_props) {
  Inherit(this, Component);
  const _this = this;
  var _messages = [];
  async function get() {
    AppState.set("InteractAIGPT/thinking", !0);
    let req = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: "Bearer sk-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ model: "gpt-3.5-turbo", messages: _messages, max_tokens: 100 }),
      }),
      json = await req.json();
    _messages.push(json.choices[json.choices.length - 1].message);
    _props.waitFor && !_this.flag("first")
      ? (_this.flag("first", !0),
        _this.bindState(AppState, _props.waitFor, (_) => {
          (_this.events.fire(InteractAI.GPT_RESPONSE, {
            content: json.choices[json.choices.length - 1].message.content,
          }),
            AppState.set(
              "InteractAIGPT/response",
              json.choices[json.choices.length - 1].message.content,
            ));
        }))
      : (_this.events.fire(InteractAI.GPT_RESPONSE, {
          content: json.choices[json.choices.length - 1].message.content,
        }),
        AppState.set(
          "InteractAIGPT/response",
          json.choices[json.choices.length - 1].message.content,
        ));
  }
  function handleRecognition(transcript) {
    _this.input(transcript);
  }
  (!(async function () {
    AppState.bind("SpeechRecognition/ready", (_) => {
      (_messages.push({ role: "system", content: _props.prompt }),
        get(),
        (function addListeners() {
          _this.bindState(AppState, "InteractAIRecognition/transcript", handleRecognition);
        })());
    });
  })(),
    (this.input = function (content) {
      (_messages.push({ role: "user", content: content }), get());
    }),
    (this.once = async function (message) {
      let messages = [{ role: "system", content: message }],
        req = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: "Bearer sk-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ model: "gpt-3.5-turbo", messages: messages, max_tokens: 500 }),
        }),
        json = await req.json();
      return json.choices[json.choices.length - 1].message.content;
    }));
}),
InteractAI.Class(function Speech(_props) {
  Inherit(this, Component);
  const _this = this;
  async function handleIncomingResponse(content) {
    (await _this.wait("touched"),
      (async function speak(text) {
        let voice = _props.voice || "XB0fDUnXU5powFXDhCwa",
          req = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${voice}?optimize_streaming_latency=${_props.latency}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "xi-api-key": "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
              },
              body: JSON.stringify({
                text: text,
                model_id: "eleven_monolingual_v1",
                voice_settings: {
                  stability: 0,
                  similarity_boost: 1,
                  style: 0.2,
                  use_speaker_boost: !0,
                },
              }),
            },
          ),
          blob = await req.blob(),
          audioURL = URL.createObjectURL(blob),
          audio = new Audio(audioURL);
        (AppState.set("InteractAISpeech/playing", !0),
          AppState.set("InteractAIGPT/thinking", !1),
          audio.play(),
          audio.addEventListener("ended", (_) => {
            AppState.set("InteractAISpeech/playing", !1);
          }));
      })(content));
  }
  function start() {
    ((_this.touched = !0), _this.events.unsub(Mouse.input, Interaction.START, start));
  }
  !(function addListeners() {
    (_this.bindState(AppState, "InteractAIGPT/response", handleIncomingResponse),
      _this.events.sub(Mouse.input, Interaction.START, start));
  })();
}),
InteractAI.Class(function SpeechRecognition() {
  Inherit(this, Component);
  const _this = this;
  var _recognition, _refresh;
  function initSR() {
    _recognition && _recognition.stop();
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    (((_recognition = new SpeechRecognition()).onstart = onStart),
      (_recognition.onresult = handleResult),
      (_recognition.onerror = handleError),
      (_recognition.continuous = !0),
      _recognition.start(),
      clearTimeout(_refresh),
      (_refresh = _this.delayedCall(initSR, 5e3)));
  }
  async function handleAudioPlaying(playing) {
    (1 == playing && _this.flag("ignore", !0),
      0 == playing &&
        _this.delayedCall((_) => {
          _this.flag("ignore", !1);
        }, 1e3));
  }
  function onStart() {}
  function handleResult(e) {
    if (
      (clearTimeout(_refresh),
      (_refresh = _this.delayedCall(initSR, 5e3)),
      AppState.get("InteractAIGPT/thinking"))
    )
      return;
    if (AppState.get("InteractAISpeech/playing")) return;
    let transcript = e.results[e.results.length - 1][0].transcript;
    AppState.set("InteractAIRecognition/transcript", transcript);
  }
  async function handleError(e) {}
  (!(function () {
    if (
      (_this.bindState(AppState, "InteractAISpeech/playing", handleAudioPlaying),
      !("SpeechRecognition" in window) && !("webkitSpeechRecognition" in window))
    )
      return (async function initVosk() {
        const sampleRate = 16e3,
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: !1,
            audio: {
              echoCancellation: !0,
              noiseSuppression: !0,
              channelCount: 1,
              sampleRate: sampleRate,
            },
          });
        await AssetLoader.loadAssets([
          "https://cdn.jsdelivr.net/npm/vosk-browser@0.0.5/dist/vosk.js",
        ]);
        const channel = new MessageChannel(),
          model = await Vosk.createModel(
            "https://storage.googleapis.com/active-theory.appspot.com/ai/vosk-model-small-en-us-0.15.tar.gz",
          );
        model.registerPort(channel.port1);
        const recognizer = new model.KaldiRecognizer(sampleRate);
        (recognizer.setWords(!0),
          recognizer.on("result", (message) => {
            if (AppState.get("InteractAIGPT/thinking")) return;
            if (AppState.get("InteractAISpeech/playing")) return;
            const result = message.result;
            result.text.length && AppState.set("InteractAIRecognition/transcript", result.text);
          }),
          recognizer.on("partialresult", (message) => {
            message.result.partial;
          }));
        const audioContext = new AudioContext();
        await audioContext.audioWorklet.addModule(
          "https://storage.googleapis.com/active-theory.appspot.com/ai/recognizer-processor.js",
        );
        const recognizerProcessor = new AudioWorkletNode(audioContext, "recognizer-processor", {
          channelCount: 1,
          numberOfInputs: 1,
          numberOfOutputs: 1,
        });
        (recognizerProcessor.port.postMessage({ action: "init", recognizerId: recognizer.id }, [
          channel.port2,
        ]),
          recognizerProcessor.connect(audioContext.destination));
        (audioContext.createMediaStreamSource(mediaStream).connect(recognizerProcessor),
          AppState.set("SpeechRecognition/ready", !0));
      })();
    (initSR(), AppState.set("SpeechRecognition/ready", !0));
  })(),
    (this.onDestroy = function () {
      _recognition.stop();
    }));
}),
