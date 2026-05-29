import { GoogleGenerativeAI } from '@google/generative-ai';
import { FirstAidResponse } from '../types';

export interface PatientContext {
  name?: string;
  bloodGroup?: string;
  allergies?: string;
  medicalConditions?: string;
  location?: string;
}

function getClient(): GoogleGenerativeAI {
  const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
  return new GoogleGenerativeAI(key);
}

const SYSTEM_PROMPT = `You are an emergency first-aid assistant for RoadSoS, a road accident emergency response app.
When given a situation, provide clear, actionable first-aid guidance.
Respond ONLY with valid JSON in this exact format:
{
  "situation": "brief description of identified situation",
  "immediateSteps": ["step1", "step2", "step3", "step4", "step5"],
  "doNotDo": ["action1", "action2"],
  "whenToCallAmbulance": "one sentence about when professional help is critical",
  "additionalInfo": "optional brief note"
}
Keep steps SHORT, ACTIONABLE, and PANIC-FRIENDLY. Max 6 immediate steps. Simple language only.`;

export async function getFirstAidGuidance(situation: string, context?: PatientContext): Promise<FirstAidResponse> {
  try {
    const genAI = getClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    let contextPrompt = '';
    if (context) {
      contextPrompt = `
\nPATIENT PROFILE CONTEXT:
- Name: ${context.name || 'Unknown'}
- Blood Group: ${context.bloodGroup || 'Not specified'}
- Allergies: ${context.allergies || 'None reported'}
- Medical Conditions: ${context.medicalConditions || 'None reported'}
- Current Location: ${context.location || 'Unknown'}

CRITICAL CONTEXTUAL INSTRUCTIONS:
1. If the patient has any ALLERGIES, do NOT suggest administering any substances, medications, or materials that could trigger these allergies.
2. If the patient has MEDICAL CONDITIONS, tailor the first-aid steps to avoid aggravating their condition.
3. Keep instructions specific, utilizing their profile details if relevant.
`;
    }

    const prompt = `${SYSTEM_PROMPT}${contextPrompt}\n\nRoad accident situation: ${situation}\n\nProvide emergency first-aid guidance as JSON:`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid response format');
    return JSON.parse(jsonMatch[0]) as FirstAidResponse;
  } catch {
    return getFallbackFirstAid(situation);
  }
}

export async function askFirstAidQuestion(question: string, context?: PatientContext): Promise<string> {
  try {
    const genAI = getClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    let contextPrompt = '';
    if (context) {
      contextPrompt = `
\nPATIENT PROFILE CONTEXT:
- Name: ${context.name || 'Unknown'}
- Blood Group: ${context.bloodGroup || 'Not specified'}
- Allergies: ${context.allergies || 'None reported'}
- Medical Conditions: ${context.medicalConditions || 'None reported'}
- Current Location: ${context.location || 'Unknown'}

CRITICAL CONTEXTUAL INSTRUCTIONS:
- Tailor your first-aid response based on the patient's medical details and allergies (e.g. do not suggest drugs they are allergic to).
- Mention that emergency responders are informed of their location/profile if helpful.
`;
    }

    const prompt = `You are an emergency first-aid assistant. Give brief, clear, actionable advice for road accident emergencies. Keep response under 100 words.${contextPrompt}\n\nQuestion: ${question}`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch {
    return 'Please call 112 for emergency assistance. Keep the victim calm and do not move them if spinal injury is suspected.';
  }
}

function getFallbackFirstAid(situation: string): FirstAidResponse {
  const lower = situation.toLowerCase();

  if (lower.includes('bleed') || lower.includes('blood')) {
    return {
      situation: 'Bleeding injury',
      immediateSteps: [
        'Apply firm pressure with clean cloth',
        'Do not remove cloth if soaked — add more on top',
        'Elevate injured limb above heart level',
        'Keep person calm and still',
        'Call 108 ambulance immediately',
      ],
      doNotDo: ['Do not remove embedded objects', 'Do not apply tourniquet unless trained'],
      whenToCallAmbulance: 'Call immediately if bleeding does not stop within 10 minutes or is gushing.',
    };
  }

  if (lower.includes('unconscious') || lower.includes('not breathing') || lower.includes('faint')) {
    return {
      situation: 'Unconscious person',
      immediateSteps: [
        'Check response — tap shoulders and shout',
        'Call 108 ambulance immediately',
        'Open airway — tilt head back, lift chin',
        'Check for breathing for 10 seconds',
        'Begin CPR: 30 chest compressions, 2 rescue breaths',
        'Continue until ambulance arrives',
      ],
      doNotDo: ['Do not move if spinal injury suspected', 'Do not give water or food'],
      whenToCallAmbulance: 'Call immediately — this is a life-threatening emergency.',
    };
  }

  if (lower.includes('fracture') || lower.includes('broken') || lower.includes('bone')) {
    return {
      situation: 'Suspected bone fracture',
      immediateSteps: [
        'Do not move the injured area',
        'Immobilize with makeshift splint if available',
        'Apply ice wrapped in cloth to reduce swelling',
        'Keep person warm and calm',
        'Call 108 for transport',
      ],
      doNotDo: ['Do not try to straighten the bone', 'Do not apply direct ice to skin'],
      whenToCallAmbulance: 'Call if it is a leg, hip, spine or neck fracture — do not attempt to move.',
    };
  }

  return {
    situation: 'Road accident',
    immediateSteps: [
      'Ensure scene is safe — turn on hazard lights',
      'Call 112 (emergency) and 108 (ambulance)',
      'Do not move injured persons unless in immediate danger',
      'Keep victims warm and calm',
      'Apply pressure to bleeding wounds with clean cloth',
      'Wait for professional help to arrive',
    ],
    doNotDo: ['Do not move someone with neck/spine injury', 'Do not give food or water', 'Do not remove helmets'],
    whenToCallAmbulance: 'Call ambulance immediately for any road accident with injuries.',
  };
}

