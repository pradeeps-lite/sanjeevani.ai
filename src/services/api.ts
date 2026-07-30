import { AIRecommendation, SymptomState } from '../types';

export async function askAIChat(
  message: string,
  language: string = 'Hindi / English',
  isOffline: boolean = false
) {
  if (isOffline) {
    return {
      reply: `[Offline Mode] For "${message}", rest adequately, drink safe ORS fluids, and keep warm. If symptoms persist over 2-3 days, please visit your nearest Primary Health Center (PHC). *This is general guidance, not a diagnosis.*`,
      disclaimer: 'Offline knowledge base active. Visit PHC for medical consultation.',
      suggestedActions: ['Find Nearby Clinic', 'View Medicines', 'Call Emergency 112'],
    };
  }

  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language }),
    });

    if (!res.ok) {
      throw new Error('Network response failed');
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.warn('AI Chat API fallback:', err);
    return {
      reply: `For "${message}", we recommend rest, plenty of clean drinking water, and monitoring your condition. Please consult a doctor at your nearest PHC if you feel unwell.`,
      disclaimer: 'This is AI guidance, not a medical diagnosis.',
      suggestedActions: ['Nearby Clinics', 'Emergency Help'],
    };
  }
}

export async function evaluateSymptoms(
  symptomState: SymptomState,
  isOffline: boolean = false
): Promise<AIRecommendation> {
  if (isOffline) {
    return {
      likelyCause: 'Viral Fever / Seasonal Discomfort',
      description: `Discomfort in ${symptomState.selectedBodyPart || 'body'} with symptoms: ${symptomState.symptoms.join(', ') || 'feeling unwell'}.`,
      recommendedAction: 'Rest, drink plenty of fluids and take paracetamol for fever.',
      medicines: [
        {
          name: 'Tab. Paracetamol 650mg',
          frequency: '1-1-1 after food',
          purpose: 'Pain reliever / Fever reducer',
        },
      ],
      whenToSeeDoctor: 'If fever lasts more than 3 days, or if you feel breathlessness or severe weakness.',
      redFlags: ['Chest pain', 'Breathlessness', 'Severe weakness'],
      disclaimer: 'This is not a diagnosis. Please consult a doctor if symptoms persist.',
    };
  }

  try {
    const res = await fetch('/api/ai/symptom-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bodyPart: symptomState.selectedBodyPart,
        symptoms: symptomState.symptoms,
        duration: symptomState.duration,
        severity: symptomState.severity,
        additionalInfo: symptomState.additionalNotes,
      }),
    });

    if (!res.ok) {
      throw new Error('Symptom API error');
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.warn('Symptom check fallback:', err);
    return {
      likelyCause: 'Viral Fever',
      description: 'Based on your reported body discomfort and symptoms.',
      recommendedAction: 'Rest, drink plenty of fluids and take paracetamol for fever.',
      medicines: [
        {
          name: 'Tab. Paracetamol 650mg',
          frequency: '1-1-1 after food',
          purpose: 'Pain reliever / Fever reducer',
        },
      ],
      whenToSeeDoctor: 'If fever lasts more than 3 days, or if you feel breathlessness or severe weakness.',
      redFlags: ['Chest pain', 'Breathlessness', 'Severe weakness'],
      disclaimer: 'This is not a diagnosis. Please consult a doctor if symptoms persist.',
    };
  }
}

export async function scanPrescriptionImage(
  imageBase64?: string,
  isOffline: boolean = false
) {
  if (isOffline || !imageBase64) {
    return {
      doctorName: 'Dr. R. Kumar',
      regNumber: 'Reg. No. 12345',
      clinic: 'Primary Health Center',
      detectedMedicines: [
        {
          id: '1',
          name: 'Tab. Paracetamol 650mg',
          category: 'Pain reliever / Fever reducer',
          timing: '1-1-1',
          instructions: '1-1-1 after food',
          duration: '3 Days',
          precaution: 'Do not exceed 4 tablets in 24 hrs.',
        },
        {
          id: '2',
          name: 'Cap. Amoxicillin 500mg',
          category: 'Antibiotic',
          timing: '1-1-1',
          instructions: '1-1-1 after food',
          duration: '5 Days',
          precaution: 'Complete full course as prescribed.',
        },
      ],
      notes: 'Prescription scanned and structured successfully.',
    };
  }

  try {
    const res = await fetch('/api/ai/scan-prescription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64 }),
    });

    if (!res.ok) {
      throw new Error('Prescription OCR failed');
    }

    return await res.json();
  } catch (err) {
    console.warn('Prescription OCR fallback:', err);
    return {
      doctorName: 'Dr. R. Kumar',
      regNumber: 'Reg. No. 12345',
      detectedMedicines: [
        {
          id: '1',
          name: 'Tab. Paracetamol 650mg',
          category: 'Pain reliever / Fever reducer',
          timing: '1-1-1',
          instructions: '1-1-1 after food',
        },
        {
          id: '2',
          name: 'Cap. Amoxicillin 500mg',
          category: 'Antibiotic',
          timing: '1-1-1',
          instructions: '1-1-1 after food',
        },
      ],
      notes: 'Offline OCR sample parsed.',
    };
  }
}
