import { Notification } from '@/types';

class NotificationService {
  private static instance: NotificationService;
  private listeners: ((notification: Notification) => void)[] = [];

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  addListener(callback: (notification: Notification) => void) {
    this.listeners.push(callback);
  }

  removeListener(callback: (notification: Notification) => void) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // Simulate receiving a notification
  simulateNotification(notification: Notification) {
    this.listeners.forEach(listener => listener(notification));
    
    // Log pour debug
    console.log('Notification simulée:', notification.title);
  }

  // Mock function to simulate real-time notifications with intervenant details
  startMockNotifications() {
    // Clear any existing timeouts to prevent multiple instances
    this.clearMockNotifications();

    const mockNotifications = [
      {
        id: Date.now().toString(),
        title: 'Arrivée de l\'intervenant',
        message: 'Sophie Martin (aide-soignante) est arrivée chez Marie Dupont',
        timestamp: new Date().toISOString(),
        type: 'info' as const,
        read: false
      },
      {
        id: (Date.now() + 1).toString(),
        title: 'Soins terminés',
        message: 'Sophie Martin (aide-soignante) a terminé les soins chez Marie Dupont',
        timestamp: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes later
        type: 'success' as const,
        read: false
      },
      {
        id: (Date.now() + 2).toString(),
        title: 'Nouvelle intervention',
        message: 'Marc Dubois (infirmier) arrive dans 15 minutes chez Jean Martin',
        timestamp: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour later
        type: 'info' as const,
        read: false
      }
    ];

    // Simulate notifications at intervals
    mockNotifications.forEach((notification, index) => {
      const timeoutId = setTimeout(() => {
        this.simulateNotification(notification);
      }, (index + 1) * 10000); // 10 seconds between each notification

      // Store timeout ID for cleanup
      this.timeoutIds.push(timeoutId);
    });
  }

  // Generate notification message with intervenant details
  createIntervenantNotification(
    intervenantName: string,
    intervenantSpeciality: string,
    patientName: string,
    type: 'check_in' | 'check_out' | 'missed'
  ): Notification {
    const specialityText = intervenantSpeciality ? ` (${intervenantSpeciality.toLowerCase()})` : '';

    let title: string;
    let message: string;

    switch (type) {
      case 'check_in':
        title = 'Arrivée de l\'intervenant';
        message = `${intervenantName}${specialityText} est arrivé(e) chez ${patientName}`;
        break;
      case 'check_out':
        title = 'Soins terminés';
        message = `${intervenantName}${specialityText} a terminé les soins chez ${patientName}`;
        break;
      case 'missed':
        title = 'Intervention manquée';
        message = `Intervention de ${intervenantName}${specialityText} manquée chez ${patientName}`;
        break;
      default:
        title = 'Notification';
        message = `Mise à jour concernant ${intervenantName}${specialityText} et ${patientName}`;
    }

    return {
      id: Date.now().toString(),
      title,
      message,
      timestamp: new Date().toISOString(),
      type: type === 'check_in' ? 'info' : type === 'check_out' ? 'success' : 'warning',
      read: false
    };
  }

  private timeoutIds: NodeJS.Timeout[] = [];

  clearMockNotifications() {
    this.timeoutIds.forEach(id => clearTimeout(id));
    this.timeoutIds = [];
  }
}

export default NotificationService;