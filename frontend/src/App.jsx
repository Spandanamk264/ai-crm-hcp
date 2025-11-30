import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateField, addChatMessage, resetForm } from './store/interactionSlice';
import { Search, Mic, Send, Bot, Calendar, Clock, ChevronDown, Paperclip, Plus, Save } from 'lucide-react';
import axios from 'axios';

function App() {
  const dispatch = useDispatch();
  const formData = useSelector((state) => state.interaction);
  const [chatInput, setChatInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- HANDLERS ---

  // 1. Handle Form Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    dispatch(updateField({ field: name, value }));
  };

  // 2. Handle Sentiment Selection
  const handleSentiment = (value) => {
    dispatch(updateField({ field: 'sentiment', value }));
  };

  // 3. Handle Chat Submission (Talk to AI)
  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    // Add User Message
    dispatch(addChatMessage({ sender: 'user', text: chatInput }));
    const userMessage = chatInput;
    setChatInput('');

    try {
      // Call Backend API
      const response = await axios.post('http://localhost:8000/chat', {
        message: userMessage
      });
      
      // Add AI Response
      dispatch(addChatMessage({ sender: 'ai', text: response.data.response }));
    } catch (error) {
      console.error("Chat Error:", error);
      dispatch(addChatMessage({ sender: 'ai', text: "Error connecting to AI Agent. Is the backend running?" }));
    }
  };

  // 4. Handle Manual Form Submission (Log to DB)
  const handleFormSubmit = async () => {
    setIsSubmitting(true);
    try {
      await axios.post('http://localhost:8000/log', {
        hcp_name: formData.hcpName,
        type: formData.interactionType,
        notes: formData.notes,
        sentiment: formData.sentiment,
        next_steps: formData.nextSteps
      });
      alert('Interaction Logged Successfully!');
      dispatch(resetForm());
    } catch (error) {
      alert('Error logging interaction.');
      console.error(error);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-slate-800">
      
      {/* --- LEFT PANEL: THE FORM --- */}
      <div className="w-2/3 h-full overflow-y-auto p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Log HCP Interaction</h1>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-6">
          
          {/* Section 1: Interaction Details */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Interaction Details</h3>
            <div className="grid grid-cols-2 gap-6">
              
              {/* HCP Name */}
              <div className="col-span-1">
                <label className="block text-xs font-medium text-slate-500 mb-1">HCP Name</label>
                <div className="relative">
                  <input 
                    type="text" 
                    name="hcpName"
                    value={formData.hcpName}
                    onChange={handleChange}
                    placeholder="Search or select HCP..."
                    className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                  />
                  <Search className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
                </div>
              </div>

              {/* Interaction Type */}
              <div className="col-span-1">
                <label className="block text-xs font-medium text-slate-500 mb-1">Interaction Type</label>
                <div className="relative">
                  <select 
                    name="interactionType"
                    value={formData.interactionType}
                    onChange={handleChange}
                    className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm appearance-none bg-white"
                  >
                    <option>Meeting</option>
                    <option>Call</option>
                    <option>Email</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Date & Time */}
              <div className="col-span-1">
                <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
                <div className="relative">
                  <input 
                    type="date" 
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <Calendar className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="col-span-1">
                <label className="block text-xs font-medium text-slate-500 mb-1">Time</label>
                <div className="relative">
                  <input 
                    type="time" 
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <Clock className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

            </div>
          </div>

          {/* Attendees */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Attendees</label>
            <input 
              type="text" 
              name="attendees"
              value={formData.attendees}
              onChange={handleChange}
              placeholder="Enter names..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
            />
          </div>

          {/* Topics Discussed */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Topics Discussed</label>
            <div className="relative">
              <textarea 
                rows="3" 
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Enter key discussion points..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm resize-none"
              ></textarea>
              <Mic className="absolute right-3 bottom-3 h-4 w-4 text-gray-400 cursor-pointer hover:text-blue-600" />
            </div>
            <button className="mt-2 text-xs font-semibold text-slate-600 flex items-center gap-1 hover:text-blue-600">
              ✨ Summarize from Voice Note (Requires Consent)
            </button>
          </div>

          <hr className="border-gray-100" />

          {/* Materials Shared */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-700">Materials Shared / Samples Distributed</label>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 border border-gray-200 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-500 italic">No materials added</span>
                <button className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium hover:bg-gray-50">
                  <Search className="h-3 w-3" /> Search/Add
                </button>
              </div>
              <div className="flex justify-between items-center p-3 border border-gray-200 rounded-lg bg-gray-50">
                <span className="text-sm text-gray-500 italic">No samples added</span>
                <button className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium hover:bg-gray-50">
                  <Plus className="h-3 w-3" /> Add Sample
                </button>
              </div>
            </div>
          </div>

          {/* Sentiment */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Observed/Inferred HCP Sentiment</label>
            <div className="flex gap-6">
              {['Positive', 'Neutral', 'Negative'].map((s) => (
                <label key={s} className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="sentiment" 
                    checked={formData.sentiment === s} 
                    onChange={() => handleSentiment(s)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700">{s}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Outcomes & Follow-up */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Outcomes</label>
              <textarea 
                rows="2" 
                name="nextSteps" // storing outcomes in nextSteps for simplicity in this demo
                value={formData.nextSteps}
                onChange={handleChange}
                placeholder="Key outcomes or agreements..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              ></textarea>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Follow-up Actions</label>
              <textarea 
                rows="2" 
                placeholder="Enter next steps or tasks..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              ></textarea>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
             <button 
               onClick={handleFormSubmit}
               disabled={isSubmitting}
               className="bg-slate-900 text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-slate-800 flex items-center gap-2"
             >
               <Save className="h-4 w-4" />
               {isSubmitting ? 'Saving...' : 'Save Interaction'}
             </button>
          </div>

        </div>
      </div>

      {/* --- RIGHT PANEL: AI ASSISTANT --- */}
      <div className="w-1/3 h-full bg-white border-l border-gray-200 flex flex-col shadow-xl z-10">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-center gap-2 bg-slate-50">
          <div className="p-1.5 bg-blue-100 rounded-md">
            <Bot className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">AI Assistant</h2>
            <p className="text-xs text-slate-500">Log interaction via chat</p>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
          {formData.chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                msg.sender === 'user' 
                  ? 'bg-blue-600 text-white rounded-br-none' 
                  : 'bg-white border border-gray-200 text-slate-700 rounded-bl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-white border-t border-gray-200">
          <form onSubmit={handleChatSubmit} className="relative">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Describe interaction..."
              className="w-full pl-4 pr-24 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm shadow-sm"
            />
            <div className="absolute right-2 top-2 flex items-center gap-1">
               <button type="submit" className="p-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                  <span className="text-xs font-semibold px-1">Log</span>
               </button>
            </div>
          </form>
          <div className="mt-2 text-center">
             <p className="text-[10px] text-gray-400">AI suggested follow-ups included below</p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;