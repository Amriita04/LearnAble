import React, { useState, useEffect } from 'react';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { NavigationBar } from '@/components/NavigationBar';
import { LearningModule } from '@/components/LearningModule';
import { ProgressTracker } from '@/components/ProgressTracker';
import { ChatInterface } from '@/components/ChatInterface';
import { VoiceAssistant } from '@/components/VoiceAssistant';
import { GestureAssistant } from '@/components/GestureAssistant';
import { GestureChatBot } from '@/components/GestureChatBot';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { LoginScreen } from '@/components/LoginScreen';
import { useToast } from '@/hooks/use-toast';
import { generateGeminiReply } from '@/lib/gemini';
import { Hand } from 'lucide-react';

interface UserSettings {
  language: string;
  modality: string;
  emotion: number;
}

interface User {
  id: string;
  email: string;
  name: string;
}

const Index = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hasCompletedWelcome, setHasCompletedWelcome] = useState(false);
  const [userSettings, setUserSettings] = useState<UserSettings>({
    language: 'en',
    modality: 'visual',
    emotion: 2,
  });
  const [currentView, setCurrentView] = useState('welcome');
  const [chatTab, setChatTab] = useState('sound');
  const [highContrast, setHighContrast] = useState(false);
  const { toast } = useToast();

  // Mock progress data
  const progressData = {
    emotionalEngagement: 78,
    learningMilestones: 12,
    totalSessions: 45,
    currentStreak: 7,
    completedModules: [
      'Introduction to Learning',
      'Visual Processing',
      'Audio Learning Basics',
      'Interactive Engagement',
      'Emotional Intelligence',
    ],
    emotionalJourney: [
      { date: '2024-01-01', emotion: 2, topic: 'Intro' },
      { date: '2024-01-02', emotion: 3, topic: 'Visual' },
      { date: '2024-01-03', emotion: 4, topic: 'Audio' },
      { date: '2024-01-04', emotion: 3, topic: 'Interactive' },
      { date: '2024-01-05', emotion: 4, topic: 'Emotional' },
      { date: '2024-01-06', emotion: 4, topic: 'Advanced' },
      { date: '2024-01-07', emotion: 3, topic: 'Review' },
    ],
  };

  // Apply high contrast mode
  useEffect(() => {
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [highContrast]);

  const handleLogin = (credentials: { email: string; password: string }) => {
    // Mock authentication
    setUser({
      id: '1',
      email: credentials.email,
      name: 'LearnAble User',
    });
    setIsAuthenticated(true);
    toast({
      title: "Welcome back!",
      description: "You've successfully signed in to LearnAble.",
    });
  };

  const handleSignup = (data: { email: string; password: string; name: string }) => {
    // Mock signup
    setUser({
      id: '1',
      email: data.email,
      name: data.name,
    });
    setIsAuthenticated(true);
    toast({
      title: "Account created!",
      description: "Welcome to LearnAble. Let's start your learning journey.",
    });
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setHasCompletedWelcome(false);
    setCurrentView('welcome');
    toast({
      title: "Signed out",
      description: "You've been successfully signed out.",
    });
  };

  const handleWelcomeComplete = (settings: UserSettings) => {
    setUserSettings(settings);
    setHasCompletedWelcome(true);
    setCurrentView('learning');

    // Mock webhook call to n8n for emotion/language setup
    const webhookData = {
      userId: user?.id,
      language: settings.language,
      modality: settings.modality,
      emotion: settings.emotion,
      timestamp: new Date().toISOString(),
    };

    console.log('Webhook data to n8n:', webhookData);

    toast({
      title: "Settings saved!",
      description: `Learning configured for ${settings.language} in ${settings.modality} mode.`,
    });
  };

  const handleEmotionFeedback = (feedback: 'up' | 'down', emotion?: string) => {
    // Mock webhook call to n8n for real-time adaptation
    const feedbackData = {
      userId: user?.id,
      feedback,
      emotion,
      currentTopic: 'Introduction to Adaptive Learning',
      timestamp: new Date().toISOString(),
    };

    console.log('Emotion feedback to n8n:', feedbackData);

    toast({
      title: "Feedback received",
      description: "We're adapting the content based on your input.",
    });
  };

  const handleModalitySwitch = (newModality: string) => {
    setUserSettings(prev => ({ ...prev, modality: newModality }));

    // Mock webhook call for modality change
    const modalityData = {
      userId: user?.id,
      previousModality: userSettings.modality,
      newModality,
      timestamp: new Date().toISOString(),
    };

    console.log('Modality switch to n8n:', modalityData);

    toast({
      title: "Learning mode switched",
      description: `Now using ${newModality} learning mode.`,
    });
  };

  const handleChatMessage = (message: string, type: 'text' | 'voice' | 'image') => {
    // Mock webhook call for chat interactions
    const chatData = {
      userId: user?.id,
      message,
      type,
      language: userSettings.language,
      modality: userSettings.modality,
      emotion: userSettings.emotion,
      timestamp: new Date().toISOString(),
    };

    console.log('Chat message to n8n:', chatData);
  };

  const handleVisualChatMessage = async (message: string, type: 'text' | 'voice' | 'image') => {
    const payload = {
      text: message,
      message: message,
      type,
      language: userSettings.language,
      modality: 'visual',
      emotion: userSettings.emotion,
      userId: user?.id,
      timestamp: new Date().toISOString(),
    };

    // 1) Try dev proxy (same-origin)
    try {
      const res = await fetch('/n8n/webhook-test/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res.ok) {
        toast({ title: 'Sent to webhook', description: 'Visual message delivered via proxy.' });
        return;
      }
      console.warn('Proxy request not OK', res.status, await res.text().catch(() => ''));
    } catch (err) {
      console.error('Proxy request failed', err);
    }

    // 2) Try direct JSON (might succeed if CORS allows)
    try {
      const res2 = await fetch('https://amrita2710.app.n8n.cloud/webhook-test/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res2.ok) {
        toast({ title: 'Sent to webhook', description: 'Visual message delivered directly.' });
        return;
      }
      console.warn('Direct request not OK', res2.status, await res2.text().catch(() => ''));
    } catch (err) {
      console.error('Direct request failed', err);
    }

    // 3) Last resort: no-cors form submit (opaque in browser but n8n receives)
    try {
      const form = new FormData();
      Object.entries(payload).forEach(([k, v]) => v != null && form.append(k, String(v)));
      await fetch('https://amrita2710.app.n8n.cloud/webhook-test/text', {
        method: 'POST',
        body: form,
        mode: 'no-cors',
      });
      toast({ title: 'Sent (fallback)', description: 'Submitted using no-cors form.' });
    } catch (e) {
      console.error('No-cors form failed', e);
      toast({ title: 'Webhook failed', description: 'Unable to deliver message.', variant: 'destructive' });
    }
  };


  const handleGestureChatMessage = async (message: string, type: 'text' | 'voice' | 'gesture' | 'image') => {
    const payload = {
      text: message,
      message: message,
      type,
      language: userSettings.language,
      modality: 'gesture',
      emotion: userSettings.emotion,
      userId: user?.id,
      timestamp: new Date().toISOString(),
    };

    // 1) Try dev proxy (same-origin)
    try {
      const res = await fetch('/n8n/webhook-test/GESTURE', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res.ok) {
        toast({ title: 'Sent to webhook', description: 'Gesture message delivered via proxy.' });
        return;
      }
      console.warn('Proxy request not OK', res.status, await res.text().catch(() => ''));
    } catch (err) {
      console.error('Proxy request failed', err);
    }

    // 2) Try direct JSON (might succeed if CORS allows)
    try {
      const res2 = await fetch('https://amrita2710.app.n8n.cloud/webhook-test/GESTURE', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res2.ok) {
        toast({ title: 'Sent to webhook', description: 'Gesture message delivered directly.' });
        return;
      }
      console.warn('Direct request not OK', res2.status, await res2.text().catch(() => ''));
    } catch (err) {
      console.error('Direct request failed', err);
    }

    // 3) Last resort: no-cors form submit (opaque in browser but n8n receives)
    try {
      const form = new FormData();
      Object.entries(payload).forEach(([k, v]) => v != null && form.append(k, String(v)));
      await fetch('https://amrita2710.app.n8n.cloud/webhook-test/GESTURE', {
        method: 'POST',
        body: form,
        mode: 'no-cors',
      });
      toast({ title: 'Sent (fallback)', description: 'Submitted using no-cors form.' });
    } catch (e) {
      console.error('No-cors form failed', e);
      toast({ title: 'Webhook failed', description: 'Unable to deliver message.', variant: 'destructive' });
    }
  };

  const handleSoundChatMessage = async (message: string, type: 'text' | 'voice' | 'image') => {
    const payload = {
      text: message,
      message: message,
      type,
      language: userSettings.language,
      modality: 'sound',
      emotion: userSettings.emotion,
      userId: user?.id,
      timestamp: new Date().toISOString(),
    };

    // 1) Try dev proxy (same-origin)
    try {
      const res = await fetch('/n8n/webhook-test/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res.ok) {
        toast({ title: 'Sent to webhook', description: 'Voice message delivered via proxy.' });
        return;
      }
      console.warn('Proxy request not OK', res.status, await res.text().catch(() => ''));
    } catch (err) {
      console.error('Proxy request failed', err);
    }

    // 2) Try direct JSON (might succeed if CORS allows)
    try {
      const res2 = await fetch('https://amrita2710.app.n8n.cloud/webhook-test/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res2.ok) {
        toast({ title: 'Sent to webhook', description: 'Voice message delivered directly.' });
        return;
      }
      console.warn('Direct request not OK', res2.status, await res2.text().catch(() => ''));
    } catch (err) {
      console.error('Direct request failed', err);
    }

    // 3) Last resort: no-cors form submit (opaque in browser but n8n receives)
    try {
      const form = new FormData();
      Object.entries(payload).forEach(([k, v]) => v != null && form.append(k, String(v)));
      await fetch('https://amrita2710.app.n8n.cloud/webhook-test/voice', {
        method: 'POST',
        body: form,
        mode: 'no-cors',
      });
      toast({ title: 'Sent (fallback)', description: 'Submitted using no-cors form.' });
    } catch (e) {
      console.error('No-cors form failed', e);
      toast({ title: 'Webhook failed', description: 'Unable to deliver message.', variant: 'destructive' });
    }
  };

  const extractReply = (raw: string) => {
    try {
      const json = JSON.parse(raw);
      if (Array.isArray(json)) {
        const first = json[0];
        const emotion = first?.emotion || first?.data?.emotion;
        const advice = first?.advice || first?.data?.advice;
        if (emotion || advice) {
          const emo = emotion ? `Emotion: ${emotion}. ` : '';
          const adv = advice ? `Advice: ${advice}` : '';
          return `${emo}${adv}`.trim() || raw;
        }
        return (first?.reply || first?.text || first?.message || raw);
      }
      const emotion = json?.emotion || json?.data?.emotion;
      const advice = json?.advice || json?.data?.advice;
      if (emotion || advice) {
        const emo = emotion ? `Emotion: ${emotion}. ` : '';
        const adv = advice ? `Advice: ${advice}` : '';
        return `${emo}${adv}`.trim() || raw;
      }
      return (json?.reply || json?.text || json?.message || json?.data?.reply || json?.data?.text || raw);
    } catch {
      return raw;
    }
  };

  const generateVisualReply = async (message: string, type: 'text' | 'voice' | 'image') => {
    const payload = {
      text: message,
      message: message,
      type,
      language: userSettings.language,
      modality: 'visual',
      emotion: userSettings.emotion,
      userId: user?.id,
      timestamp: new Date().toISOString(),
    };

    // Prefer proxy
    try {
      const res = await fetch('/n8n/webhook-test/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const text = await res.text();
        const reply = extractReply(text);
        toast({ title: 'Webhook response (proxy)', description: reply.slice(0, 140) });
        return reply || null;
      }
    } catch { }

    // Fallback direct
    try {
      const res2 = await fetch('https://amrita2710.app.n8n.cloud/webhook-test/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res2.ok) {
        const text = await res2.text();
        const reply = extractReply(text);
        toast({ title: 'Webhook response (direct)', description: reply.slice(0, 140) });
        return reply || null;
      }
    } catch { }

    // If no readable webhook response, use Gemini as a fallback
    const gemini = await generateGeminiReply(
      `You are a helpful AI learning assistant specializing in visual learning. User language: ${userSettings.language}. Modality: visual learning. Emotion level: ${userSettings.emotion}. 
      
      Provide helpful, educational responses focused on visual learning techniques, visual aids, diagrams, charts, and visual memory techniques. Be encouraging and supportive. Keep responses concise but informative.
      
      User question: ${message}`
    );
    return gemini ?? null;
  };


  const generateGestureReply = async (message: string, type: 'text' | 'voice' | 'gesture' | 'image') => {
    const payload = {
      text: message,
      message: message,
      type,
      language: userSettings.language,
      modality: 'gesture',
      emotion: userSettings.emotion,
      userId: user?.id,
      timestamp: new Date().toISOString(),
    };

    // Prefer proxy
    try {
      const res = await fetch('/n8n/webhook-test/GESTURE', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const text = await res.text();
        const reply = extractReply(text);
        toast({ title: 'Webhook response (proxy)', description: reply.slice(0, 140) });
        return reply || null;
      }
    } catch { }

    // Fallback direct
    try {
      const res2 = await fetch('https://amrita2710.app.n8n.cloud/webhook-test/GESTURE', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res2.ok) {
        const text = await res2.text();
        const reply = extractReply(text);
        toast({ title: 'Webhook response (direct)', description: reply.slice(0, 140) });
        return reply || null;
      }
    } catch { }

    // If no readable webhook response, use Gemini as a fallback
    const gemini = await generateGeminiReply(
      `You are a helpful AI learning assistant specializing in gesture recognition and sign language. User language: ${userSettings.language}. Modality: gesture/sign language learning. Emotion level: ${userSettings.emotion}. 
      
      Provide helpful, educational responses focused on gesture recognition, sign language, non-verbal communication, and body language. Be encouraging and supportive. Keep responses concise but informative and suitable for voice output.
      
      User question: ${message}`
    );
    return gemini ?? null;
  };

  const generateSoundReply = async (message: string, type: 'text' | 'voice' | 'image') => {
    const payload = {
      text: message,
      message: message,
      type,
      language: userSettings.language,
      modality: 'sound',
      emotion: userSettings.emotion,
      userId: user?.id,
      timestamp: new Date().toISOString(),
    };

    // Prefer proxy
    try {
      const res = await fetch('/n8n/webhook-test/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const text = await res.text();
        const reply = extractReply(text);
        toast({ title: 'Webhook response (proxy)', description: reply.slice(0, 140) });
        return reply || null;
      }
    } catch { }

    // Fallback direct
    try {
      const res2 = await fetch('https://amrita2710.app.n8n.cloud/webhook-test/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
      });
      if (res2.ok) {
        const text = await res2.text();
        const reply = extractReply(text);
        toast({ title: 'Webhook response (direct)', description: reply.slice(0, 140) });
        return reply || null;
      }
    } catch { }

    // If no readable webhook response, use Gemini as a fallback
    const gemini = await generateGeminiReply(
      `You are a helpful AI learning assistant specializing in audio and voice-based learning. User language: ${userSettings.language}. Modality: sound/audio learning. Emotion level: ${userSettings.emotion}. 
      
      Provide helpful, educational responses focused on audio learning techniques, voice training, pronunciation, listening skills, and auditory memory techniques. Be encouraging and supportive. Keep responses concise but informative.
      
      User question: ${message}`
    );
    return gemini ?? null;
  };

  // If not authenticated, show login screen
  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} onSignup={handleSignup} />;
  }

  // If authenticated but hasn't completed welcome, show welcome screen
  if (!hasCompletedWelcome) {
    return <WelcomeScreen onComplete={handleWelcomeComplete} />;
  }

  // Main application interface
  return (
    <div className={`min-h-screen ${highContrast ? 'high-contrast' : ''}`}>
      <NavigationBar
        currentView={currentView}
        onViewChange={setCurrentView}
        onLogout={handleLogout}
        highContrast={highContrast}
        onToggleContrast={() => setHighContrast(!highContrast)}
      />

      <main className="container mx-auto px-4 py-6">
        {currentView === 'welcome' && (
          <WelcomeScreen onComplete={handleWelcomeComplete} />
        )}

        {currentView === 'learning' && (
          <LearningModule
            currentTopic="Introduction to Adaptive Learning"
            modality={userSettings.modality}
            emotion={userSettings.emotion}
            language={userSettings.language}
            onEmotionFeedback={handleEmotionFeedback}
            onModalitySwitch={handleModalitySwitch}
          />
        )}

        {currentView === 'progress' && (
          <ProgressTracker
            data={progressData}
            language={userSettings.language}
          />
        )}

        {currentView === 'chat' && (
          <div className="max-w-4xl mx-auto">
            <div className="card-adaptive p-4 mb-4">
              <h2 className="text-xl font-semibold mb-2">Choose your assistant</h2>
              <p className="text-muted-foreground text-sm">Each tab adapts the bot to a different modality.</p>
            </div>
            <Tabs value={chatTab} onValueChange={setChatTab} className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="visual">Visual</TabsTrigger>
                <TabsTrigger value="sound">Sound</TabsTrigger>
                <TabsTrigger value="gesture">Gesture/Sound</TabsTrigger>
              </TabsList>

              <TabsContent value="visual">
                <ChatInterface
                  language={userSettings.language}
                  modality="visual"
                  emotion={userSettings.emotion}
                  onSendMessage={handleVisualChatMessage}
                  autoFocus
                  generateBotReply={generateVisualReply}
                />
              </TabsContent>

              <TabsContent value="sound">
                <VoiceAssistant
                  language={userSettings.language}
                  emotion={userSettings.emotion}
                  onSendMessage={handleSoundChatMessage}
                  generateBotReply={generateSoundReply}
                />
              </TabsContent>

              <TabsContent value="gesture">
                <GestureChatBot
                  language={userSettings.language}
                  emotion={userSettings.emotion}
                  onSendMessage={handleGestureChatMessage}
                  generateBotReply={generateGestureReply}
                />
              </TabsContent>
            </Tabs>
          </div>
        )}

        {currentView === 'settings' && (
          <div className="max-w-2xl mx-auto">
            <div className="card-adaptive p-8 text-center">
              <h1 className="text-2xl font-bold mb-4">Settings</h1>
              <p className="text-muted-foreground mb-6">
                Customize your LearnAble experience
              </p>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-adaptive rounded-2xl">
                  <h3 className="font-semibold">Current Language: {userSettings.language}</h3>
                  <h3 className="font-semibold">Learning Mode: {userSettings.modality}</h3>
                  <h3 className="font-semibold">High Contrast: {highContrast ? 'On' : 'Off'}</h3>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
