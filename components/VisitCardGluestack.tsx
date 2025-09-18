import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Clock, User, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Circle, TriangleAlert as AlertTriangle } from 'lucide-react-native';
import { Visit, Caregiver } from '@/types';
import { router } from 'expo-router';
import { useThemeContext } from '@/context/ThemeContext';
import { Box, HStack, VStack, GText, Badge } from '@/components/ui/GluestackComponents';

interface VisitCardProps {
  visit: Visit;
  caregiver: Caregiver;
}

export default function VisitCardGluestack({ visit, caregiver }: VisitCardProps) {
  const { colors } = useThemeContext();

  const getStatusColor = (status: Visit['status']) => {
    switch (status) {
      case 'completed':
        return '#10B981';
      case 'in-progress':
        return '#F59E0B';
      case 'scheduled':
        return '#6B7280';
      case 'cancelled':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusIcon = (status: Visit['status']) => {
    const color = getStatusColor(status);
    switch (status) {
      case 'completed':
        return <CheckCircle size={20} color={color} />;
      case 'in-progress':
        return <AlertCircle size={20} color={color} />;
      default:
        return <Circle size={20} color={color} />;
    }
  };

  const getStatusText = (status: Visit['status']) => {
    switch (status) {
      case 'completed':
        return 'Terminée';
      case 'in-progress':
        return 'En cours';
      case 'scheduled':
        return 'Prévue';
      case 'cancelled':
        return 'Annulée';
      default:
        return 'Inconnue';
    }
  };

  const getStatusVariant = (status: Visit['status']) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in-progress':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'secondary';
    }
  };

  const isVisitLate = () => {
    if (visit.status !== 'scheduled') return false;

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    return visit.date === today && currentTime > visit.startTime;
  };

  const handlePress = () => {
    router.push(`/visit/${visit.id}`);
  };

  const visitIsLate = isVisitLate();

  return (
    <TouchableOpacity onPress={handlePress}>
      <Box
        backgroundColor={visit.status === 'completed' ? colors.successLight : colors.surface}
        borderRadius={12}
        padding={16}
        style={{
          marginBottom: 12,
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
          ...(visitIsLate && {
            borderLeftWidth: 4,
            borderLeftColor: '#EF4444',
          }),
        }}
      >
        <VStack>
          {/* Indicateur de retard */}
          {visitIsLate && (
            <HStack
              style={{
                backgroundColor: '#FEF2F2',
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 12,
                alignSelf: 'flex-start',
                marginBottom: 8,
              }}
            >
              <AlertTriangle size={16} color="#EF4444" />
              <GText
                fontSize={12}
                fontWeight="600"
                color="#EF4444"
                style={{ marginLeft: 4 }}
              >
                En retard
              </GText>
            </HStack>
          )}

          {/* Header avec heure et status */}
          <HStack style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <HStack>
              <Clock size={16} color="#6B7280" />
              <GText
                fontSize={14}
                fontWeight="600"
                color={colors.textSecondary}
                style={{ marginLeft: 4 }}
              >
                {visit.startTime} - {visit.endTime}
              </GText>
            </HStack>

            <HStack>
              {getStatusIcon(visit.status)}
              <GText
                fontSize={12}
                fontWeight="500"
                color={getStatusColor(visit.status)}
                style={{ marginLeft: 4 }}
              >
                {getStatusText(visit.status)}
              </GText>
            </HStack>
          </HStack>

          {/* Info intervenant */}
          <HStack style={{ marginBottom: 12 }}>
            <User size={16} color="#6B7280" />
            <GText
              fontSize={16}
              fontWeight="600"
              color={colors.text}
              style={{ marginLeft: 4 }}
            >
              {caregiver.name}
            </GText>
            <GText
              fontSize={14}
              color={colors.textSecondary}
              style={{ marginLeft: 4 }}
            >
              • {caregiver.role}
            </GText>
          </HStack>

          {/* Types de soins */}
          <HStack style={{ flexWrap: 'wrap' }}>
            {visit.careType.map((type, index) => (
              <Badge key={index} variant="primary" size="sm" style={{ marginRight: 8, marginBottom: 4 }}>
                {type}
              </Badge>
            ))}
          </HStack>
        </VStack>
      </Box>
    </TouchableOpacity>
  );
}