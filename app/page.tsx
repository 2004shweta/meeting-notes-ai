"use client";

import { useState, useRef } from "react";
import { Upload, FileText, Edit3, Send, Download, Trash2, Sparkles, Clock, Users, Zap, CheckCircle, AlertCircle, Info } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface SummaryData {
  content: string;
  timestamp: string;
  demo?: boolean;
}

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [customPrompt, setCustomPrompt] = useState("Summarize the key points and action items from this meeting transcript");
  const [isGenerating, setIsGenerating] = useState(false);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedSummary, setEditedSummary] = useState("");
  const [emailRecipients, setEmailRecipients] = useState("");
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === "text/plain" || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setTranscript(e.target?.result as string);
          toast.success("Transcript uploaded successfully!");
        };
        reader.readAsText(file);
      } else {
        toast.error("Please upload a .txt file");
      }
    }
  };

  const handleGenerateSummary = async () => {
    if (!transcript.trim()) {
      toast.error("Please upload a transcript first");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript,
          prompt: customPrompt,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate summary");
      }

      const data = await response.json();
      setSummary({
        content: data.summary,
        timestamp: new Date().toISOString(),
        demo: data.demo || false,
      });
      setEditedSummary(data.summary);
      
      if (data.demo) {
        toast.success("Demo summary generated! Add OpenAI API key for AI-powered summaries.");
      } else {
        toast.success("Summary generated successfully!");
      }
    } catch (error) {
      console.error("Error generating summary:", error);
      toast.error("Failed to generate summary. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveEdit = () => {
    if (summary) {
      setSummary({
        ...summary,
        content: editedSummary,
      });
      setIsEditing(false);
      toast.success("Summary updated successfully!");
    }
  };

  const handleShareViaEmail = async () => {
    if (!emailRecipients.trim()) {
      toast.error("Please enter recipient email addresses");
      return;
    }

    if (!summary) {
      toast.error("No summary to share");
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipients: emailRecipients.split(",").map(email => email.trim()),
          summary: summary.content,
          subject: "Meeting Summary",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send email");
      }

      toast.success("Summary shared successfully!");
      setEmailRecipients("");
    } catch (error) {
      console.error("Error sending email:", error);
      toast.error("Failed to send email. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleDownloadSummary = () => {
    if (!summary) return;
    
    const blob = new Blob([summary.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `meeting-summary-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Summary downloaded successfully!");
  };

  const resetAll = () => {
    setTranscript("");
    setSummary(null);
    setEditedSummary("");
    setEmailRecipients("");
    setIsEditing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.success("All data cleared!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#f9fafb',
            borderRadius: '12px',
            padding: '16px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          },
        }}
      />
      
      {/* Header Section */}
      <header className="relative overflow-hidden bg-white/80 backdrop-blur-sm border-b border-gray-200/50">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mb-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              AI Meeting Notes
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                Summarizer
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Transform lengthy meeting transcripts into concise, actionable summaries with AI-powered intelligence. 
              Customize prompts, edit results, and share insights seamlessly.
            </p>
            
            {/* Feature highlights */}
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 mt-8">
              <div className="flex items-center gap-2 text-gray-600 bg-white/60 px-4 py-2 rounded-full border border-gray-200/50">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                <span className="text-sm font-medium">AI-Powered</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 bg-white/60 px-4 py-2 rounded-full border border-gray-200/50">
                <Edit3 className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                <span className="text-sm font-medium">Customizable</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 bg-white/60 px-4 py-2 rounded-full border border-gray-200/50">
                <Send className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                <span className="text-sm font-medium">Easy Sharing</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Left Column - Input Section */}
          <div className="xl:col-span-1 space-y-6">
            {/* File Upload Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden hover:shadow-2xl transition-all duration-300">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 sm:px-6 py-4">
                <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3">
                  <Upload className="w-5 h-5 sm:w-6 sm:h-6" />
                  Upload Transcript
                </h2>
              </div>
              <div className="p-4 sm:p-6">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 sm:p-8 text-center hover:border-blue-400 transition-all duration-300 hover:bg-blue-50/50">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt"
                    onChange={handleFileUpload}
                    className="hidden"
                    aria-label="Upload transcript file"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-base sm:text-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg p-2"
                    aria-label="Choose transcript file"
                  >
                    <Upload className="w-5 h-5 sm:w-6 sm:h-6" />
                    Choose .txt file
                  </button>
                  <p className="text-gray-500 mt-3 text-sm">
                    or drag and drop your transcript file here
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Supports plain text files only
                  </p>
                </div>
                
                {transcript && (
                  <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-green-800">
                          Transcript loaded successfully
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          {transcript.length.toLocaleString()} characters • Ready for processing
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setTranscript("")}
                      className="mt-3 text-red-600 hover:text-red-700 text-sm flex items-center gap-2 hover:bg-red-50 px-3 py-1 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      aria-label="Clear transcript"
                    >
                      <Trash2 size={14} />
                      Clear transcript
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Custom Prompt Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden hover:shadow-2xl transition-all duration-300">
              <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 sm:px-6 py-4">
                <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3">
                  <Edit3 className="w-5 h-5 sm:w-6 sm:h-6" />
                  Custom Instructions
                </h2>
              </div>
              <div className="p-4 sm:p-6">
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Enter your custom prompt..."
                  className="w-full p-3 sm:p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all duration-200 bg-gray-50/50 focus:bg-white"
                  rows={4}
                  aria-label="Custom prompt for summary generation"
                />
                <div className="mt-4 p-4 bg-purple-50 rounded-xl border border-purple-200">
                  <h4 className="text-sm font-semibold text-purple-800 mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Example prompts:
                  </h4>
                  <ul className="text-xs text-purple-700 space-y-1">
                    <li>• &quot;Summarize in bullet points for executives&quot;</li>
                    <li>• &quot;Highlight only action items and deadlines&quot;</li>
                    <li>• &quot;Create a timeline of events discussed&quot;</li>
                    <li>• &quot;Focus on decisions made and next steps&quot;</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerateSummary}
              disabled={!transcript.trim() || isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 sm:py-5 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:shadow-md transform hover:-translate-y-0.5 disabled:transform-none focus:outline-none focus:ring-4 focus:ring-blue-500/50"
              aria-label={isGenerating ? "Generating summary..." : "Generate AI summary"}
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-white"></div>
                  <span>Generating Summary...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span>Generate AI Summary</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column - Output Section */}
          <div className="xl:col-span-2 space-y-6">
            {/* Generated Summary Card */}
            {summary && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden hover:shadow-2xl transition-all duration-300">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-4 sm:px-6 py-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3">
                      <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
                      Generated Summary
                      {summary.demo && (
                        <span className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Demo Mode
                        </span>
                      )}
                    </h2>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                        title="Edit summary"
                        aria-label="Edit summary"
                      >
                        <Edit3 size={16} className="sm:w-[18px] sm:h-[18px]" />
                      </button>
                      <button
                        onClick={handleDownloadSummary}
                        className="text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                        title="Download summary"
                        aria-label="Download summary"
                      >
                        <Download size={16} className="sm:w-[18px] sm:h-[18px]" />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 sm:p-6">
                  {isEditing ? (
                    <div className="space-y-4">
                      <textarea
                        value={editedSummary}
                        onChange={(e) => setEditedSummary(e.target.value)}
                        className="w-full p-3 sm:p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none transition-all duration-200 bg-gray-50/50 focus:bg-white"
                        rows={10}
                        aria-label="Edit summary content"
                      />
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          onClick={handleSaveEdit}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                        >
                          <CheckCircle size={16} className="sm:w-[18px] sm:h-[18px]" />
                          Save Changes
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(false);
                            setEditedSummary(summary.content);
                          }}
                          className="bg-gray-600 hover:bg-gray-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 sm:p-6 border border-gray-200">
                        <div className="whitespace-pre-wrap text-gray-700 leading-relaxed text-sm sm:text-base">{summary.content}</div>
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 flex-shrink-0" />
                          <span>Generated: {new Date(summary.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 flex-shrink-0" />
                          <span>{summary.content.length.toLocaleString()} characters</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Email Sharing Card */}
            {summary && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden hover:shadow-2xl transition-all duration-300">
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 sm:px-6 py-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center gap-3">
                    <Send className="w-5 h-5 sm:w-6 sm:h-6" />
                    Share via Email
                  </h2>
                </div>
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
                    <input
                      type="text"
                      value={emailRecipients}
                      onChange={(e) => setEmailRecipients(e.target.value)}
                      placeholder="Enter email addresses (comma-separated)"
                      className="w-full pl-10 pr-4 py-3 sm:py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 focus:bg-white"
                      aria-label="Email recipients"
                    />
                  </div>
                  <button
                    onClick={handleShareViaEmail}
                    disabled={!emailRecipients.trim() || isSending}
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 sm:py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:shadow-md focus:outline-none focus:ring-4 focus:ring-purple-500/50"
                    aria-label={isSending ? "Sending summary..." : "Send summary"}
                  >
                    {isSending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
                        <span>Sending Summary...</span>
                      </>
                    ) : (
                      <>
                        <Send size={16} className="sm:w-[18px] sm:h-[18px]" />
                        <span>Send Summary</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Reset Button */}
            {(transcript || summary) && (
              <button
                onClick={resetAll}
                className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-3 sm:py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-3 focus:outline-none focus:ring-4 focus:ring-red-500/50"
                aria-label="Reset all data"
              >
                <Trash2 size={16} className="sm:w-[18px] sm:h-[18px]" />
                Reset All Data
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p className="text-sm">
              Powered by AI • Built with Next.js • Professional Meeting Notes Management
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
