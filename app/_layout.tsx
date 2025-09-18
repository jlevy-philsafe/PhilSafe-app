import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { VisitProvider } from '@/context/VisitContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { UserProvider, useSessionUser } from '@/context/UserContext';
import { GluestackProvider } from '@/providers/GluestackProvider';

function AuthNavigator() {
  const { session, profile, loading, isProfileComplete } = useSessionUser();
  const router = useRouter();
  const segments = useSegments();
  const [isMounted, setIsMounted] = useState(false);
  const [lastNavigationPath, setLastNavigationPath] = useState<string | null>(null);
  const [navigationInProgress, setNavigationInProgress] = useState(false);

  // Log pour debugging - affiche l'état à chaque changement (commenté pour réduire le bruit)
  // console.log('🔍 AuthNavigator render:', {
  //   hasSession: !!session,
  //   userId: session?.user?.id,
  //   profileExists: !!profile,
  //   profileRole: profile?.role,
  //   profileFullName: profile?.full_name,
  //   isProfileComplete,
  //   loading,
  //   isMounted,
  //   currentSegment: segments[0]
  // });

  // Attendre que le composant soit monté avant d'autoriser la navigation
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    // Attendre que le composant soit monté ET que le chargement soit terminé
    if (!isMounted || loading) return;
    
    // Vérification supplémentaire pour s'assurer que le router est prêt
    if (!router) return;
    

    // Navigation conditionnelle basée sur l'état d'authentification
    const inAuthGroup = segments[0] === 'auth' || segments[0] === 'login' || segments[0] === 'signup';
    const inCompleteProfile = segments[0] === 'complete-profile';

    // Vérification améliorée pour inclure les sous-routes valides
    const tabsRoutes = ['(tabs)'];
    const caregiverRoutes = ['(caregiver)'];

    // Fonction pour détecter si on est dans la stack tabs (y compris sous-routes)
    const inTabsGroup = segments[0] === '(tabs)';
    const inCaregiverGroup = segments[0] === '(caregiver)';
    const inDevRoute = segments[0] === 'debug' || segments[0] === 'admin' || segments[0] === 'import-diagnostic';

    // Utiliser setTimeout pour s'assurer que la navigation se fait après le rendu
    const navigate = (path: string) => {
      // Vérification de navigation en double
      if (navigationInProgress) {
        return;
      }

      if (lastNavigationPath === path) {
        return;
      }

      // Double vérification avant navigation
      if (!isMounted || !router) {
        return;
      }

      setNavigationInProgress(true);
      setLastNavigationPath(path);

      setTimeout(() => {
        // Vérification finale avant navigation
        if (!isMounted || !router) {
          setNavigationInProgress(false);
          return;
        }
        try {
          router.replace(path);
        } finally {
          setNavigationInProgress(false);
          // Reset après un délai pour permettre une nouvelle navigation si nécessaire
          setTimeout(() => setLastNavigationPath(null), 2000);
        }
      }, 100);
    };

    // Pas de session → page de connexion
    if (!session && !inAuthGroup) {
      navigate('/auth');
      return;
    }

    // Session mais pas de profil chargé → attendre le chargement du profil
    if (session && !profile) {
      return;
    }

    // Session + profil incomplet → page de complétion
    if (session && profile && !isProfileComplete && !inCompleteProfile) {
      navigate('/complete-profile');
      return;
    }

    // Session + profil complet → redirection selon le rôle (sauf routes de dev)
    if (session && profile && isProfileComplete && !inDevRoute) {
      const userRole = profile.role;

      // Détection complète des pages détail - EXEMPTION TOTALE
      const isDetailPage = segments.some(segment =>
        segment === 'intervention-detail' ||
        segment === 'family-visit-detail' ||
        segment.includes('intervention-detail') ||
        segment.includes('family-visit-detail') ||
        segment.includes('-detail') || // Toute page avec -detail
        segment.startsWith('[id]') // Toute page avec paramètre dynamique
      );

      // Routes partagées accessibles par tous les rôles - Approche plus robuste
      const isSharedRoute = isDetailPage; // Toutes les pages détail sont partagées


      // Vérifier si l'utilisateur est dans la bonne stack selon son rôle
      if (userRole === 'aidant' && !inTabsGroup && !isSharedRoute) {
        navigate('/(tabs)');
      } else if (userRole === 'intervenant' && !inCaregiverGroup && !isSharedRoute) {
        navigate('/(caregiver)');
      }
      // Si l'utilisateur aidant est dans la stack intervenant ou vice versa, rediriger (sauf routes partagées)
      else if (userRole === 'aidant' && inCaregiverGroup && !isSharedRoute) {
        navigate('/(tabs)');
      } else if (userRole === 'intervenant' && inTabsGroup && !isSharedRoute) {
        navigate('/(caregiver)');
      }
    }
  }, [session, profile, loading, isProfileComplete, segments, isMounted]);

  // Afficher un écran de chargement pendant l'initialisation
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="auth" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="complete-profile" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(caregiver)" />
      <Stack.Screen name="visit/[id]" />
      <Stack.Screen name="import-diagnostic" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <GluestackProvider>
          <AuthProvider>
            <UserProvider>
              <VisitProvider>
                <>
                  <AuthNavigator />
                  <StatusBar style="auto" />
                  <Toast />
                </>
              </VisitProvider>
            </UserProvider>
          </AuthProvider>
        </GluestackProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
});