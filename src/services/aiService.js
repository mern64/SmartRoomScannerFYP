import { ROOM_TEMPLATES } from '../utils/constants';

export class AIService {
  static async generateDesign(roomData, userPrompt) {
    try {
      // Simulate AI processing delay
      return await this.simulateAIResponse(roomData, userPrompt);
    } catch (error) {
      console.error('AI Service Error:', error);
      throw new Error('Failed to generate design');
    }
  }

  static async simulateAIResponse(roomData, userPrompt) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const { type } = roomData;
    
    // Mock AI response based on room type
    const designTemplates = {
      livingRoom: {
        furniture: [
          { type: 'sofa', position: { x: 1, y: 2, z: 0 }, rotation: 0 },
          { type: 'table', position: { x: 2, y: 1, z: 0 }, rotation: 90 },
          { type: 'chair', position: { x: 3, y: 1.5, z: 0 }, rotation: 180 },
        ],
        description: 'A cozy living room setup with optimal seating arrangement'
      },
      bedroom: {
        furniture: [
          { type: 'bed', position: { x: 1, y: 1.5, z: 0 }, rotation: 0 },
          { type: 'desk', position: { x: 3, y: 0.5, z: 0 }, rotation: 90 },
          { type: 'chair', position: { x: 2.5, y: 0.5, z: 0 }, rotation: 0 },
        ],
        description: 'A comfortable bedroom layout with dedicated workspace'
      },
      study: {
        furniture: [
          { type: 'desk', position: { x: 1, y: 1, z: 0 }, rotation: 0 },
          { type: 'chair', position: { x: 1, y: 0.5, z: 0 }, rotation: 0 },
          { type: 'bookshelf', position: { x: 2.5, y: 1, z: 0 }, rotation: 90 },
        ],
        description: 'An efficient study space with ample storage'
      },
      custom: {
        furniture: [
          { type: 'desk', position: { x: 1, y: 1, z: 0 }, rotation: 0 },
          { type: 'chair', position: { x: 1, y: 0.5, z: 0 }, rotation: 0 },
          { type: 'bookshelf', position: { x: 2, y: 1, z: 0 }, rotation: 90 },
        ],
        description: 'A customized room layout based on your dimensions'
      }
    };

    return designTemplates[type] || designTemplates.livingRoom;
  }
}