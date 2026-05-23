import webpush from 'web-push';
import User from '../models/User';

// Configure web-push
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidEmail = process.env.VAPID_EMAIL;

if (vapidPublicKey && vapidPrivateKey && vapidEmail) {
  webpush.setVapidDetails(vapidEmail, vapidPublicKey, vapidPrivateKey);
}

export async function sendNotificationToUser(userId, payload) {
  try {
    const user = await User.findById(userId);
    
    if (!user || !user.notificationSubscription) {
      return false;
    }
    
    await webpush.sendNotification(
      user.notificationSubscription,
      JSON.stringify(payload)
    );
    
    return true;
  } catch (error) {
    console.error('Error sending notification:', error);
    return false;
  }
}

export async function sendNotificationToRadius(
  centerLat,
  centerLon,
  radiusKm,
  payload
) {
  try {
    const { getDistance } = await import('geolib');
    const User = (await import('../models/User')).default;
    
    const users = await User.find({
      'location.latitude': { $exists: true },
      'location.longitude': { $exists: true },
      'notificationSubscription': { $exists: true },
    });
    
    const notificationsSent = [];
    
    for (const user of users) {
      if (!user.location.latitude || !user.location.longitude) {
        continue;
      }
      
      const distance = getDistance(
        { latitude: centerLat, longitude: centerLon },
        { latitude: user.location.latitude, longitude: user.location.longitude }
      );
      
      // getDistance returns meters, convert to km
      const distanceKm = distance / 1000;
      
      if (distanceKm <= radiusKm) {
        const sent = await sendNotificationToUser(user._id, payload);
        if (sent) {
          notificationsSent.push(user._id);
        }
      }
    }
    
    return notificationsSent;
  } catch (error) {
    console.error('Error sending radius notifications:', error);
    return [];
  }
}

