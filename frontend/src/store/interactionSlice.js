// src/store/interactionSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  hcpName: '',
  interactionType: 'Meeting',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  attendees: '',
  notes: '',
  sentiment: 'Neutral',
  nextSteps: '',
  chatHistory: [
    { sender: 'ai', text: 'Log interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy") or ask for help.' }
  ]
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    addChatMessage: (state, action) => {
      state.chatHistory.push(action.payload);
    },
    resetForm: () => initialState,
    setFormData: (state, action) => {
         // This allows the AI to fill the form
         return { ...state, ...action.payload };
    }
  }
});

export const { updateField, addChatMessage, resetForm, setFormData } = interactionSlice.actions;
export default interactionSlice.reducer;