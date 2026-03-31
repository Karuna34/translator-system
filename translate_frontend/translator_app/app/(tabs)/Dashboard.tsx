
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Globe, Hand, User, Play } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const TranslatorDashboard = () => {
  const router = useRouter();

  // ✅ Time + Date logic
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDate = time.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formattedTime = time.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const hour = time.getHours();

  let greeting = 'Hello';
  if (hour < 12) greeting = 'Good Morning';
  else if (hour < 18) greeting = 'Good Afternoon';
  else greeting = 'Good Evening';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />

      {/* Sidebar */}
      <View style={styles.sidebar}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Globe size={28} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.logoTitle}>Translator AI</Text>
            <Text style={styles.logoSubtitle}>Nepali • English</Text>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity style={[styles.menuItem, styles.activeMenuItem]}>
            <Text style={styles.menuIcon}>🏠</Text>
            <Text style={styles.menuText}>Dashboard</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/translator')}
          >
            <Text style={styles.menuIcon}>🔤</Text>
            <Text style={styles.menuTextInactive}>Translator</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/gesture')}
          >
            <Text style={styles.menuIcon}>✋</Text>
            <Text style={styles.menuTextInactive}>Gesture</Text>
            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>Live</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <User size={22} color="#9CA3AF" />
            <Text style={styles.menuTextInactive}>Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomProfile}>
          <View style={styles.profileAvatar}>
            <Text style={{ fontSize: 24 }}>👤</Text>
          </View>
          <View>
            <Text style={styles.profileName}>Karuna</Text>
            <Text style={styles.onlineStatus}>● Online</Text>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        <View style={styles.topBar}>
          <Text style={styles.breadcrumb}>Dashboard / Overview</Text>

          <View style={styles.topRight}>
            <View style={styles.systemStatus}>
              <View style={styles.greenDot} />
              <Text style={styles.statusText}>All Systems Online</Text>
            </View>
            <View style={styles.userInitials}>
              <Text style={styles.initialsText}>KA</Text>
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Welcome Card */}
          <View style={styles.welcomeCard}>
            <View>
              <Text style={styles.dateText}>
                {formattedDate} • {formattedTime}
              </Text>

              <Text style={styles.welcomeText}>
                {greeting},{' '}
                <Text style={styles.nameHighlight}>Karuna</Text> 👋
              </Text>

              <Text style={styles.newTranslations}>
                You have 24 new translations since your last session
              </Text>
            </View>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => router.push('/translator')}
            >
              <Text style={styles.startButtonText}>Start Translating</Text>
              <Play size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Globe size={32} color="#3B82F6" />
              </View>
              <Text style={styles.statLabel}>TOTAL TRANSLATIONS</Text>
              <Text style={styles.statValue}>1,284</Text>
              <Text style={styles.statChange}>
                ↑12% <Text style={styles.statChangeLabel}>today</Text>
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.statIconContainer, { backgroundColor: '#F59E0B20' }]}>
                <Hand size={32} color="#F59E0B" />
              </View>
              <Text style={styles.statLabel}>GESTURES DETECTED</Text>
              <Text style={styles.statValue}>342</Text>
              <Text style={styles.statChange}>
                ↑8% <Text style={styles.statChangeLabel}>today</Text>
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.statIconContainer, { backgroundColor: '#10B98120' }]}>
                <Text style={{ fontSize: 32 }}>🎯</Text>
              </View>
              <Text style={styles.statLabel}>NLP ACCURACY</Text>
              <Text style={styles.statValue}>96.2%</Text>
              <Text style={styles.statChange}>
                ↑0.4% <Text style={styles.statChangeLabel}>this week</Text>
              </Text>
            </View>
          </View>

          {/* Feature Cards */}
          <View style={styles.featureCardsContainer}>
            <View style={styles.featureCard}>
              <View style={styles.featureHeader}>
                <View style={[styles.featureIcon, { backgroundColor: '#3B82F620' }]}>
                  <Globe size={28} color="#3B82F6" />
                </View>
                <Text style={styles.translationCount}>1,284 translations</Text>
              </View>
              <Text style={styles.featureTitle}>Translator</Text>
              <Text style={styles.featureDescription}>
                Translate between Nepali and English instantly with AI-powered NLP.
              </Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureHeader}>
                <View style={[styles.featureIcon, { backgroundColor: '#F59E0B20' }]}>
                  <Hand size={28} color="#F59E0B" />
                </View>
                <Text style={styles.liveTagText}>LIVE • CV MODEL</Text>
              </View>
              <Text style={styles.featureTitle}>Gesture Detection</Text>
              <Text style={styles.featureDescription}>
                Convert hand signs into Nepali or English using computer vision.
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    flexDirection: 'row',
  },
  sidebar: {
    width: 280,
    backgroundColor: '#111111',
    borderRightWidth: 1,
    borderRightColor: '#222',
    paddingVertical: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  logo: {
    width: 48,
    height: 48,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  logoSubtitle: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  menuContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginVertical: 4,
    borderRadius: 16,
  },
  activeMenuItem: {
    backgroundColor: '#1F1F1F',
  },
  menuIcon: {
    fontSize: 22,
    marginRight: 16,
  },
  menuText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  menuTextInactive: {
    color: '#9CA3AF',
    fontSize: 16,
  },
  liveBadge: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    marginLeft: 'auto',
  },
  liveText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  bottomProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  profileAvatar: {
    width: 40,
    height: 40,
    backgroundColor: '#374151',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  profileName: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  onlineStatus: {
    color: '#4ADE80',
    fontSize: 12,
  },
  mainContent: {
    flex: 1,
  },
  topBar: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  breadcrumb: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  systemStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F1F1F',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  greenDot: {
    width: 8,
    height: 8,
    backgroundColor: '#4ADE80',
    borderRadius: 999,
    marginRight: 8,
  },
  statusText: {
    color: '#4ADE80',
    fontSize: 14,
  },
  userInitials: {
    width: 40,
    height: 40,
    backgroundColor: '#2563EB',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  scrollContent: {
    padding: 32,
    paddingBottom: 60,
  },
  welcomeCard: {
    backgroundColor: '#1A1A2E',
    borderRadius: 24,
    padding: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  dateText: {
    color: '#9CA3AF',
    fontSize: 15,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 8,
    lineHeight: 40,
  },
  nameHighlight: {
    color: '#60A5FA',
  },
  newTranslations: {
    color: '#9CA3AF',
    marginTop: 12,
    fontSize: 16,
  },
  startButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#111111',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#222',
  },
  statIconContainer: {
    width: 56,
    height: 56,
    backgroundColor: '#3B82F620',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  statLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statValue: {
    fontSize: 42,
    fontWeight: '700',
    marginVertical: 8,
  },
  statChange: {
    color: '#4ADE80',
    fontSize: 15,
  },
  statChangeLabel: {
    color: '#6B7280',
  },
  featureCardsContainer: {
    flexDirection: width > 900 ? 'row' : 'column',
    gap: 16,
  },
  featureCard: {
    flex: 1,
    backgroundColor: '#111111',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: '#222',
  },
  featureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  translationCount: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  featureTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  featureDescription: {
    color: '#9CA3AF',
    lineHeight: 22,
    fontSize: 15,
  },
  featureFooter: {
    marginTop: 32,
  },
  nlpTag: {
    backgroundColor: '#6B21A820',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  nlpTagText: {
    color: '#C084FC',
    fontSize: 12,
    fontWeight: '600',
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F766E20',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  liveDot: {
    width: 8,
    height: 8,
    backgroundColor: '#14B8A6',
    borderRadius: 999,
    marginRight: 6,
  },
  liveTagText: {
    color: '#14B8A6',
    fontSize: 12,
    fontWeight: '600',
  },
  gestureCount: {
    color: '#9CA3AF',
    fontSize: 14,
  },
});

export default TranslatorDashboard;