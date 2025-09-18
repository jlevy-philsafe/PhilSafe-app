import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { useThemeContext } from '@/context/ThemeContext';
import { Box, VStack, HStack, GText, Badge } from '@/components/ui/GluestackComponents';
import ThemeToggleGluestack from '@/components/ThemeToggleGluestack';
import ThemeToggle from '@/components/ThemeToggle';
import EventCard from '@/components/EventCard';
import EventCardGluestack from '@/components/EventCardGluestack';
import VisitCard from '@/components/VisitCard';
import VisitCardGluestack from '@/components/VisitCardGluestack';
import { caregivers } from '@/data/mockData';
import { useVisits } from '@/context/VisitContext';

export default function DebugScreen() {
  const { colors } = useThemeContext();
  const { visits, events } = useVisits();

  // Exemple de données pour les tests
  const sampleEvent = events.length > 0 ? events[0] : {
    id: '1',
    type: 'check-in' as const,
    message: 'Début de l\'intervention',
    timestamp: new Date().toISOString(),
  };

  const sampleVisit = visits.length > 0 ? visits[0] : {
    id: '1',
    caregiverId: '1',
    patientName: 'Marie Dubois',
    date: '2024-01-15',
    startTime: '09:00',
    endTime: '11:00',
    status: 'scheduled' as const,
    careType: ['Aide à la toilette', 'Prise de médicaments'],
    address: '123 rue de la Paix, Paris',
  };

  const sampleCaregiver = caregivers.find(c => c.id === sampleVisit.caregiverId) || caregivers[0];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, padding: 16 }}>
        <VStack gap={24}>
          <Box>
            <GText fontSize={24} fontWeight="bold" style={{ marginBottom: 16 }}>
              Debug Gluestack UI
            </GText>
          </Box>

          {/* Ancien ThemeToggle */}
          <Box>
            <GText fontSize={18} fontWeight="600" style={{ marginBottom: 12 }}>
              Ancien ThemeToggle
            </GText>
            <ThemeToggle />
          </Box>

          {/* Nouveau ThemeToggle Gluestack */}
          <Box>
            <GText fontSize={18} fontWeight="600" style={{ marginBottom: 12 }}>
              Nouveau ThemeToggle (Gluestack)
            </GText>
            <ThemeToggleGluestack />
          </Box>

          {/* Test des composants de base */}
          <Box>
            <GText fontSize={18} fontWeight="600" style={{ marginBottom: 12 }}>
              Composants de Base
            </GText>

            <VStack gap={12}>
              <Box backgroundColor={colors.surface} padding={16} borderRadius={8}>
                <GText>Box avec background surface</GText>
              </Box>

              <HStack gap={8}>
                <Badge variant="primary">Primary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="error">Error</Badge>
              </HStack>

              <VStack gap={8}>
                <GText fontSize={16} fontWeight="600">Text avec différentes tailles</GText>
                <GText fontSize={14}>Text normal</GText>
                <GText fontSize={12} color={colors.textSecondary}>Text secondaire</GText>
              </VStack>
            </VStack>
          </Box>

          {/* Test des couleurs du thème */}
          <Box>
            <GText fontSize={18} fontWeight="600" style={{ marginBottom: 12 }}>
              Couleurs du Thème
            </GText>

            <VStack gap={8}>
              <HStack gap={8}>
                <Box backgroundColor={colors.primary} style={{ width: 40, height: 40, borderRadius: 8 }} />
                <GText>Primary: {colors.primary}</GText>
              </HStack>

              <HStack gap={8}>
                <Box backgroundColor={colors.surface} style={{ width: 40, height: 40, borderRadius: 8, borderWidth: 1, borderColor: colors.border }} />
                <GText>Surface: {colors.surface}</GText>
              </HStack>

              <HStack gap={8}>
                <Box backgroundColor={colors.primaryLight} style={{ width: 40, height: 40, borderRadius: 8 }} />
                <GText>Primary Light: {colors.primaryLight}</GText>
              </HStack>
            </VStack>
          </Box>

          {/* Comparaison EventCard */}
          <Box>
            <GText fontSize={18} fontWeight="600" style={{ marginBottom: 12 }}>
              EventCard - Comparaison
            </GText>

            <VStack gap={12}>
              <Box>
                <GText fontSize={14} fontWeight="500" style={{ marginBottom: 8 }}>
                  Ancien EventCard
                </GText>
                <EventCard event={sampleEvent} />
              </Box>

              <Box>
                <GText fontSize={14} fontWeight="500" style={{ marginBottom: 8 }}>
                  Nouveau EventCard (Gluestack)
                </GText>
                <EventCardGluestack event={sampleEvent} />
              </Box>
            </VStack>
          </Box>

          {/* Comparaison VisitCard */}
          <Box>
            <GText fontSize={18} fontWeight="600" style={{ marginBottom: 12 }}>
              VisitCard - Comparaison
            </GText>

            <VStack gap={12}>
              <Box>
                <GText fontSize={14} fontWeight="500" style={{ marginBottom: 8 }}>
                  Ancien VisitCard
                </GText>
                <VisitCard visit={sampleVisit} caregiver={sampleCaregiver} />
              </Box>

              <Box>
                <GText fontSize={14} fontWeight="500" style={{ marginBottom: 8 }}>
                  Nouveau VisitCard (Gluestack)
                </GText>
                <VisitCardGluestack visit={sampleVisit} caregiver={sampleCaregiver} />
              </Box>
            </VStack>
          </Box>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}