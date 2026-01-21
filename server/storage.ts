// This app runs entirely locally on the device
// No server-side storage is needed for the game
// This file is kept minimal for potential future use

export interface IStorage {
  // Add any storage methods if needed in the future
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
