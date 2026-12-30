package com.vibecode.empire

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.util.Locale

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private var tts: TextToSpeech? = null

    private val voiceLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { res ->
        if (res.resultCode == RESULT_OK && res.data != null) {
            val matches = res.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
            val text = matches?.firstOrNull()?.trim()
            if (!text.isNullOrEmpty()) {
                val safeJson = JSONObject.quote(text)
                webView.post {
                    webView.evaluateJavascript(
                        "if(window.VibeCode && window.VibeCode.AssistantUI){window.VibeCode.AssistantUI.handleUserMessage($safeJson);}",
                        null
                    )
                }
            }
        }
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun startVoice(langTag: String) {
            runOnUiThread {
                try {
                    val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE, if (langTag.isNotBlank()) langTag else "vi-VN")
                        putExtra(RecognizerIntent.EXTRA_PROMPT, "Nói chuyện với Aria...")
                    }
                    voiceLauncher.launch(intent)
                } catch (_: Exception) {
                }
            }
        }

        @JavascriptInterface
        fun speak(text: String, langTag: String) {
            runOnUiThread {
                tts?.let { engine ->
                    engine.language = Locale.forLanguageTag(if (langTag.isNotBlank()) langTag else "vi-VN")
                    engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "aria_tts")
                }
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.parseColor("#0b0e14")
        window.navigationBarColor = Color.parseColor("#0b0e14")

        tts = TextToSpeech(this) { }

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#0b0e14"))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            addJavascriptInterface(AndroidBridge(), "AndroidNative")
            webChromeClient = WebChromeClient()
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)
            }
        }

        setContentView(webView)
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")
    }

    override fun onDestroy() {
        tts?.shutdown()
        super.onDestroy()
    }
}
