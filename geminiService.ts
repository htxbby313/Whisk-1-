import {
  SearchParams,
  TripItinerary,
  BlogPost,
  ChatMode,
  GroundingSource,
  VerifiedSpotResult,
} from './types';
import { getClientAuthHeaders } from './src/lib/clientAuthHeaders';

/**
 * Client service that proxies all Gemini requests through the application's
 * server-side API endpoints. Never exposes API keys or imports @google/genai in the browser.
 */

export const generateItinerary = async (params: SearchParams): Promise<TripItinerary> => {
  const response = await fetch('/api/gemini/itinerary', {
    method: 'POST',
    headers: await getClientAuthHeaders(),
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Server responded with status ${response.status}`);
  }

  return response.json();
};

export const searchMapsPlaces = async (params: {
  query?: string;
  destination?: string;
  latitude?: number;
  longitude?: number;
}): Promise<{
  spots: VerifiedSpotResult[];
  text: string;
  sources: GroundingSource[];
  model: string;
}> => {
  const response = await fetch('/api/gemini/places', {
    method: 'POST',
    headers: await getClientAuthHeaders(),
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Places lookup failed with status ${response.status}`);
  }

  return response.json();
};

export interface NearestAirportResult {
  code: string;
  name: string;
  city: string;
  country: string;
  distanceKm: number;
  label: string;
}

export const findNearestAirport = async (coords: {
  latitude: number;
  longitude: number;
}): Promise<NearestAirportResult> => {
  const response = await fetch('/api/location/nearest-airport', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(coords),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Airport lookup failed with status ${response.status}`);
  }

  return response.json();
};

export const generateBlogPost = async (
  itinerary: TripItinerary
): Promise<Omit<BlogPost, 'id' | 'imageUrl' | 'createdAt'>> => {
  // Send only public-safe destination and search intel. Never private itinerary details or personal schedule
  const publicSearchIntel = (itinerary.groundingSources || [])
    .slice(0, 8)
    .map((s) => ({
      title: s.title,
      snippet: s.snippet,
    }));

  const publicSpotHints = (itinerary.recommendations || [])
    .filter((r) => r.type === 'restaurant' || r.type === 'tour')
    .slice(0, 4)
    .map((r) => ({ name: r.name, type: r.type }));

  const firstCoord = itinerary.days
    ?.flatMap((d) => d.activities || [])
    .find((a) => typeof a.latitude === 'number' && typeof a.longitude === 'number');

  const response = await fetch('/api/gemini/blog-post', {
    method: 'POST',
    headers: await getClientAuthHeaders(),
    body: JSON.stringify({
      destination: itinerary.destination,
      duration: itinerary.duration,
      searchIntel: publicSearchIntel,
      spotHints: publicSpotHints,
      geoCoordinates: firstCoord
        ? { latitude: firstCoord.latitude, longitude: firstCoord.longitude }
        : undefined,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Server responded with status ${response.status}`);
  }

  return response.json();
};

export const sendChatMessage = async (
  message: string,
  history: any[] = [],
  mode: ChatMode = 'standard',
  coords?: { latitude: number; longitude: number }
): Promise<{ text?: string; sources?: GroundingSource[]; model?: string }> => {
  const response = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: await getClientAuthHeaders(),
    body: JSON.stringify({
      message,
      history,
      mode,
      latitude: coords?.latitude,
      longitude: coords?.longitude,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Chat error: ${response.status}`);
  }

  return response.json();
};

/**
 * Server-Sent Events (SSE) streaming for real-time text chunks + grounding metadata
 */
export const sendChatMessageStream = async (
  message: string,
  history: any[] = [],
  onChunk: (text: string) => void,
  mode: ChatMode = 'standard',
  coords?: { latitude: number; longitude: number }
): Promise<{ text: string; sources: GroundingSource[]; model?: string }> => {
  const response = await fetch('/api/gemini/chat/stream', {
    method: 'POST',
    headers: await getClientAuthHeaders(),
    body: JSON.stringify({
      message,
      history,
      mode,
      latitude: coords?.latitude,
      longitude: coords?.longitude,
    }),
  });

  if (!response.ok || !response.body) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Streaming failed with status: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let accumulated = '';
  let sources: GroundingSource[] = [];
  let model: string | undefined;
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const dataStr = line.slice(6).trim();
        if (dataStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.text) {
            accumulated += parsed.text;
            onChunk(parsed.text);
          }
          if (Array.isArray(parsed.sources)) {
            sources = parsed.sources;
          }
          if (parsed.model) {
            model = parsed.model;
          }
          if (parsed.error) {
            throw new Error(parsed.error);
          }
        } catch (err: any) {
          if (err?.message && !err.message.includes('JSON')) {
            throw err;
          }
        }
      }
    }
  }

  return { text: accumulated, sources, model };
};

/**
 * Connect to server-side Gemini Live API bridge over WebSocket
 */
export const connectLiveSession = (callbacks: {
  onAudio?: (base64Audio: string) => void;
  onText?: (text: string) => void;
  onInterrupted?: () => void;
  onError?: (err: any) => void;
  onClose?: () => void;
}) => {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/live`;
  const ws = new WebSocket(wsUrl);

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.audio && callbacks.onAudio) callbacks.onAudio(data.audio);
      if (data.text && callbacks.onText) callbacks.onText(data.text);
      if (data.interrupted && callbacks.onInterrupted) callbacks.onInterrupted();
      if (data.error && callbacks.onError) callbacks.onError(data.error);
    } catch (e) {
      callbacks.onError?.(e);
    }
  };

  ws.onerror = (e) => callbacks.onError?.(e);
  ws.onclose = () => callbacks.onClose?.();

  return {
    sendAudio: (base64Pcm: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ audio: base64Pcm }));
      }
    },
    sendText: (text: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ text }));
      }
    },
    sendVideo: (base64Jpeg: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ video: base64Jpeg, mimeType: 'image/jpeg' }));
      }
    },
    close: () => {
      ws.close();
    },
  };
};

export const suggestPackingItems = async (params: {
  destination: string;
  duration?: string;
  interests?: string[];
}): Promise<Array<{ item: string; category: string }>> => {
  const response = await fetch('/api/gemini/suggest-packing', {
    method: 'POST',
    headers: await getClientAuthHeaders(),
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Packing suggestions failed (${response.status})`);
  }

  const data = await response.json();
  return Array.isArray(data.items) ? data.items : [];
};

export const syncAuthenticatedAccount = async (idToken: string): Promise<void> => {
  const response = await fetch('/api/sql/users/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to sync account');
  }
};

export const recordLegalConsentBackend = async (
  idToken: string,
  payload: {
    version: string;
    marketingOptIn: boolean;
    destination?: string;
    tripLength?: string;
    previewUrl?: string;
  }
): Promise<void> => {
  const response = await fetch('/api/legal/consent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      version: payload.version,
      acceptedAll: true,
      acceptedTerms: true,
      acceptedPrivacy: true,
      acceptedCookies: true,
      acceptedUgc: true,
      acceptedRefunds: true,
      acceptedDisclaimer: true,
      marketingOptIn: Boolean(payload.marketingOptIn),
      ...(payload.destination ? { destination: payload.destination } : {}),
      ...(payload.tripLength ? { tripLength: payload.tripLength } : {}),
      ...(payload.previewUrl ? { previewUrl: payload.previewUrl } : {}),
    }),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to record backend legal consent');
  }
};

export const fetchTripToolkit = async (idToken: string, itineraryId: string) => {
  const response = await fetch(`/api/sql/trips/${encodeURIComponent(itineraryId)}/toolkit`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to load trip toolkit');
  }
  return response.json();
};

export const addTripPackingItem = async (
  idToken: string,
  itineraryId: string,
  payload: { destination: string; item: string; category: string }
) => {
  const response = await fetch(`/api/sql/trips/${encodeURIComponent(itineraryId)}/packing`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to add packing item');
  }
  return response.json();
};

export const toggleTripPackingItem = async (
  idToken: string,
  itemId: number,
  isPacked: boolean
) => {
  const response = await fetch(`/api/sql/packing/${itemId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ isPacked }),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to update packing item');
  }
  return response.json();
};

export const deleteTripPackingItem = async (idToken: string, itemId: number) => {
  const response = await fetch(`/api/sql/packing/${itemId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to delete packing item');
  }
  return response.json();
};

export const addTripJournalNote = async (
  idToken: string,
  itineraryId: string,
  payload: { destination: string; title: string; content: string; rating: number }
) => {
  const response = await fetch(`/api/sql/trips/${encodeURIComponent(itineraryId)}/notes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to save journal note');
  }
  return response.json();
};

export const deleteTripJournalNote = async (idToken: string, noteId: number) => {
  const response = await fetch(`/api/sql/notes/${noteId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to delete journal note');
  }
  return response.json();
};

export const swapItineraryStop = async (payload: {
  destination: string;
  dayTheme: string;
  activity: {
    time: string;
    location: string;
    description?: string;
    neighborhood?: string;
  };
  otherStops: string[];
  preference?: string;
  budget?: string;
  pace?: string;
}): Promise<{
  time: string;
  location: string;
  description: string;
  insiderTip?: string;
  neighborhood?: string;
  walkTime?: string;
}> => {
  const response = await fetch('/api/gemini/swap-stop', {
    method: 'POST',
    headers: await getClientAuthHeaders(),
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message =
      response.status === 401
        ? 'Sign in to swap stops with AI.'
        : errorData.error || 'Could not swap this stop right now.';
    throw new Error(message);
  }
  const data = await response.json();
  if (!data?.activity?.location) {
    throw new Error('Could not generate a replacement stop. Please try again.');
  }
  return data.activity;
};
