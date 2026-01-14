
import { Batch, DailyEntry, FeedStock, EggOutEntry, User, CalculatedDailyStats } from '../types';
import { APP_CONFIG } from '../config';

/**
 * KATHEER ROBUST DATABASE SERVICE
 * Includes migration logic for older versions and storage protection.
 */
class FarmDatabase {
  private STABLE_KEYS = {
    BATCHES: 'katheer_batches_v3',
    ENTRIES: 'katheer_entries_v3',
    FEED: 'katheer_feed_v3',
    EGGS: 'katheer_eggs_v3',
    USERS: 'katheer_users_v3'
  };

  private LEGACY_KEYS = {
    V1: ['poultry_batches', 'poultry_entries', 'poultry_feed_stocks', 'poultry_egg_out', 'poultry_all_users'],
    V2: ['katheer_batches_v2', 'katheer_entries_v2', 'katheer_feed_v2', 'katheer_eggs_v2', 'katheer_users_v2']
  };

  constructor() {
    this.migrateData();
  }

  private migrateData() {
    this.LEGACY_KEYS.V2.forEach((oldKey, index) => {
      const data = localStorage.getItem(oldKey);
      const newKey = Object.values(this.STABLE_KEYS)[index];
      if (data && !localStorage.getItem(newKey)) {
        localStorage.setItem(newKey, data);
      }
    });

    this.LEGACY_KEYS.V1.forEach((oldKey, index) => {
      const data = localStorage.getItem(oldKey);
      const newKey = Object.values(this.STABLE_KEYS)[index];
      if (data && !localStorage.getItem(newKey)) {
        localStorage.setItem(newKey, data);
      }
    });
  }

  getInitialUsers(): User[] {
    const data = localStorage.getItem(this.STABLE_KEYS.USERS);
    return data ? JSON.parse(data) : APP_CONFIG.DEFAULT_USERS;
  }

  getInitialBatches(): Batch[] {
    const data = localStorage.getItem(this.STABLE_KEYS.BATCHES);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  }

  getInitialEntries(): DailyEntry[] {
    const data = localStorage.getItem(this.STABLE_KEYS.ENTRIES);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  }

  getInitialFeed(): FeedStock[] {
    const data = localStorage.getItem(this.STABLE_KEYS.FEED);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  }

  getInitialEggs(): EggOutEntry[] {
    const data = localStorage.getItem(this.STABLE_KEYS.EGGS);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  }

  calculateBatchStats(batch: Batch, allEntries: DailyEntry[]): CalculatedDailyStats[] {
    let femaleRemaining = batch.initialFemaleCount || 0;
    let maleRemaining = batch.initialMaleCount || 0;
    
    const sortedEntries = [...allEntries]
      .filter(e => e.batchId === batch.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return sortedEntries.map(entry => {
      femaleRemaining -= (entry.mortalityFemale || 0);
      maleRemaining -= (entry.mortalityMale || 0);
      const totalBirds = femaleRemaining + maleRemaining;
      const totalFeed = (entry.femaleFeed || 0) + (entry.maleFeed || 0);
      
      return {
        date: entry.date,
        currentFemaleCount: femaleRemaining,
        currentMaleCount: maleRemaining,
        totalFeed: Number(totalFeed.toFixed(3)),
        femaleFeed: entry.femaleFeed || 0,
        maleFeed: entry.maleFeed || 0,
        feedAverage: totalBirds > 0 ? Number(((totalFeed / totalBirds) * 1000).toFixed(2)) : 0,
        femaleFeedAverage: femaleRemaining > 0 ? Number(((entry.femaleFeed / femaleRemaining) * 1000).toFixed(2)) : 0,
        maleFeedAverage: maleRemaining > 0 ? Number(((entry.maleFeed / maleRemaining) * 1000).toFixed(2)) : 0,
        eggPercentage: femaleRemaining > 0 ? Number(((entry.eggCount / femaleRemaining) * 100).toFixed(2)) : 0,
        eggCount: entry.eggCount || 0,
        damagedEggCount: entry.damagedEggCount || 0,
        mortalityFemale: entry.mortalityFemale || 0,
        mortalityMale: entry.mortalityMale || 0,
        notes: entry.notes
      };
    });
  }

  getFarmSummary(batches: Batch[], entries: DailyEntry[], feedStocks: FeedStock[]) {
    const activeBatches = batches.filter(b => b.isActive);
    const globalActiveStats = activeBatches.map(batch => {
      const stats = this.calculateBatchStats(batch, entries);
      const latest = stats.length > 0 ? stats[stats.length - 1] : null;
      const batchEntries = entries.filter(e => e.batchId === batch.id);
      const latestEntry = batchEntries.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

      return {
        batchId: batch.id,
        name: batch.name,
        currentFemale: latest ? latest.currentFemaleCount : batch.initialFemaleCount,
        currentMale: latest ? latest.currentMaleCount : batch.initialMaleCount,
        currentBirds: latest ? (latest.currentFemaleCount + latest.currentMaleCount) : (batch.initialFemaleCount + batch.initialMaleCount),
        latestEggPercentage: latest ? latest.eggPercentage : 0,
        latestEggCount: latestEntry ? latestEntry.eggCount : 0,
        latestDamagedEggCount: latestEntry ? (latestEntry.damagedEggCount || 0) : 0,
        latestFeedAverage: latest ? latest.feedAverage : 0,
        latestFemaleFeedAverage: latest ? latest.femaleFeedAverage : 0,
        latestMaleFeedAverage: latest ? latest.maleFeedAverage : 0,
        latestMortalityFemale: latest ? latest.mortalityFemale : 0,
        latestMortalityMale: latest ? latest.mortalityMale : 0,
        totalFeedKg: latest ? latest.totalFeed : 0,
      };
    });

    const totals = globalActiveStats.reduce((acc, curr) => ({
      birds: acc.birds + curr.currentBirds,
      females: acc.females + curr.currentFemale,
      males: acc.males + curr.currentMale,
      eggs: acc.eggs + curr.latestEggCount,
      feed: acc.feed + curr.totalFeedKg,
      totalMortality: acc.totalMortality + curr.latestMortalityFemale + curr.latestMortalityMale,
      mortalityFemale: acc.mortalityFemale + curr.latestMortalityFemale,
      mortalityMale: acc.mortalityMale + curr.latestMortalityMale,
    }), { birds: 0, females: 0, males: 0, eggs: 0, feed: 0, totalMortality: 0, mortalityFemale: 0, mortalityMale: 0 });

    const totalReceived = feedStocks.reduce((sum, f) => sum + f.amountKg, 0);
    const totalConsumed = entries.reduce((sum, e) => sum + (e.femaleFeed || 0) + (e.maleFeed || 0), 0);

    const sumBatchFemaleFeedAvg = globalActiveStats.reduce((acc, b) => acc + (b.latestFemaleFeedAverage * b.currentFemale), 0);
    const sumBatchMaleFeedAvg = globalActiveStats.reduce((acc, b) => acc + (b.latestMaleFeedAverage * b.currentMale), 0);

    return {
      globalActiveStats,
      totalBirds: totals.birds,
      totalFemales: totals.females,
      totalMales: totals.males,
      totalEggs: Number(totals.eggs.toFixed(2)),
      totalMortality: totals.totalMortality,
      mortalityFemale: totals.mortalityFemale,
      mortalityMale: totals.mortalityMale,
      farmFeedAverage: totals.birds > 0 ? Number(((totals.feed / totals.birds) * 1000).toFixed(2)) : 0,
      farmFemaleFeedAvg: totals.females > 0 ? Number((sumBatchFemaleFeedAvg / totals.females).toFixed(2)) : 0,
      farmMaleFeedAvg: totals.males > 0 ? Number((sumBatchMaleFeedAvg / totals.males).toFixed(2)) : 0,
      farmEggPercentage: totals.females > 0 ? Number(((totals.eggs / totals.females) * 100).toFixed(2)) : 0,
      closingStock: Number((totalReceived - totalConsumed).toFixed(3))
    };
  }

  exportCloudFile() {
    const backup = {
      batches: this.getInitialBatches(),
      entries: this.getInitialEntries(),
      feed: this.getInitialFeed(),
      eggs: this.getInitialEggs(),
      users: this.getInitialUsers(),
      exportDate: new Date().toISOString(),
      version: APP_CONFIG.VERSION
    };
    
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `katheer_cloud_backup_${new Date().toISOString().split('T')[0]}.katheer`;
    link.click();
  }

  async importCloudFile(file: File): Promise<boolean> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (!data.batches || !data.entries) throw new Error("Invalid Format");
          
          localStorage.setItem(this.STABLE_KEYS.BATCHES, JSON.stringify(data.batches));
          localStorage.setItem(this.STABLE_KEYS.ENTRIES, JSON.stringify(data.entries));
          localStorage.setItem(this.STABLE_KEYS.FEED, JSON.stringify(data.feed));
          localStorage.setItem(this.STABLE_KEYS.EGGS, JSON.stringify(data.eggs));
          localStorage.setItem(this.STABLE_KEYS.USERS, JSON.stringify(data.users));
          
          window.location.reload(); 
          resolve(true);
        } catch (err) {
          console.error(err);
          resolve(false);
        }
      };
      reader.readAsText(file);
    });
  }

  saveBatches(data: Batch[]) { localStorage.setItem(this.STABLE_KEYS.BATCHES, JSON.stringify(data)); }
  saveEntries(data: DailyEntry[]) { localStorage.setItem(this.STABLE_KEYS.ENTRIES, JSON.stringify(data)); }
  saveFeed(data: FeedStock[]) { localStorage.setItem(this.STABLE_KEYS.FEED, JSON.stringify(data)); }
  saveEggs(data: EggOutEntry[]) { localStorage.setItem(this.STABLE_KEYS.EGGS, JSON.stringify(data)); }
  saveUsers(data: User[]) { localStorage.setItem(this.STABLE_KEYS.USERS, JSON.stringify(data)); }
}

export const db = new FarmDatabase();
