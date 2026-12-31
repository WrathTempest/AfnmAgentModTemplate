// Steam API interface for renderer process
// This communicates with the main process via IPC

export interface SteamUserInfo {
  name: string;
  steamId: string;
}

export interface WorkshopItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  visibility: 'public' | 'friends' | 'private';
  filePath: string;
  previewImagePath?: string;
}

export interface WorkshopSubscription {
  publishedFileId: string;
  installPath: string;
  sizeOnDisk: number;
  downloadPending: boolean;
  title?: string;
  description?: string;
  tags?: string[];
}

export class SteamService {
  private static instance: SteamService;
  private readonly sessionUnlockedAchievements = new Set<string>();

  public static getInstance(): SteamService {
    if (!SteamService.instance) {
      SteamService.instance = new SteamService();
    }
    return SteamService.instance;
  }

  private constructor() {}

  // Check if Steam API is available and ready
  public async isReady(): Promise<boolean> {
    try {
      const result = await window.electronAPI.invoke('steam:isAvailable');
      return result || false;
    } catch (error) {
      console.error('Error checking Steam readiness:', error);
      return false;
    }
  }

  // Achievement methods
  public async unlockAchievement(achievementId: string): Promise<boolean> {
    if (this.sessionUnlockedAchievements.has(achievementId)) {
      return true; // Already unlocked in this session
    }
    this.sessionUnlockedAchievements.add(achievementId);

    try {
      const result = await window.electronAPI.invoke('steam:unlockAchievement', achievementId);
      return result || false;
    } catch (error) {
      console.error(`Error unlocking achievement ${achievementId}:`, error);
      return false;
    }
  }

  public async isAchievementUnlocked(achievementId: string): Promise<boolean> {
    try {
      const result = await window.electronAPI.invoke('steam:isAchievementUnlocked', achievementId);
      return result || false;
    } catch (error) {
      console.error(`Error checking achievement ${achievementId}:`, error);
      return false;
    }
  }

  public async clearAchievement(achievementId: string): Promise<boolean> {
    try {
      const result = await window.electronAPI.invoke('steam:clearAchievement', achievementId);
      return result || false;
    } catch (error) {
      console.error(`Error clearing achievement ${achievementId}:`, error);
      return false;
    }
  }

  // Get the Steam game language (returns Steam language name like "english", "french", etc.)
  public async getGameLanguage(): Promise<string | null> {
    try {
      const result = await window.electronAPI.invoke('steam:getGameLanguage');
      return result || null;
    } catch (error) {
      console.error('Error getting Steam game language:', error);
      return null;
    }
  }

  // Get user information
  public async getUserInfo(): Promise<SteamUserInfo | null> {
    try {
      const result = await window.electronAPI.invoke('steam:getUserInfo');
      return result || null;
    } catch (error) {
      console.error('Error getting user info:', error);
      return null;
    }
  }

  // Set the rich presence shown to friends in the Steam client. Mirrors the
  // status text used by the Discord presence hook.
  public async setRichPresence(state: string): Promise<boolean> {
    try {
      const result = await window.electronAPI.invoke('steam:richPresence:set', state);
      return result || false;
    } catch (error) {
      console.error('Error setting Steam rich presence:', error);
      return false;
    }
  }

  public async clearRichPresence(): Promise<boolean> {
    try {
      const result = await window.electronAPI.invoke('steam:richPresence:clear');
      return result || false;
    } catch (error) {
      console.error('Error clearing Steam rich presence:', error);
      return false;
    }
  }

  // Force download a workshop item that may be missing or needs update
  async downloadWorkshopItem(publishedFileId: string, highPriority: boolean): Promise<boolean> {
    try {
      const result = await window.electronAPI.invoke(
        'steam:workshop:downloadItem',
        publishedFileId,
        highPriority,
      );
      return result || false;
    } catch (error) {
      console.error(`Error downloading workshop item ${publishedFileId}:`, error);
      return false;
    }
  }

  async getSubscribedItems(): Promise<WorkshopSubscription[]> {
    try {
      const items = (await window.electronAPI.invoke(
        'steam:workshop:getSubscribedItems',
      )) as WorkshopSubscription[];

      const subscriptions: WorkshopSubscription[] = items.map((item) => ({
        publishedFileId: item.publishedFileId,
        installPath: item.installPath,
        sizeOnDisk: item.sizeOnDisk,
        downloadPending: item.downloadPending,
        title: item.title,
        description: item.description,
        tags: item.tags,
      }));

      return subscriptions;
    } catch (error) {
      console.error('Failed to get subscribed items:', error);
      return [];
    }
  }
}

// Export singleton instance
export const steamService = SteamService.getInstance();
