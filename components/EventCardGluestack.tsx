import React from 'react';
import { Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Activity, Pill } from 'lucide-react-native';
import { Event } from '@/types';
import { useThemeContext } from '@/context/ThemeContext';
import { Box, HStack, VStack, GText } from '@/components/ui/GluestackComponents';

interface EventCardProps {
  event: Event;
}

export default function EventCardGluestack({ event }: EventCardProps) {
  const { colors } = useThemeContext();

  const getEventIcon = (type: Event['type']) => {
    switch (type) {
      case 'check-in':
        return <Activity size={16} color="#3B82F6" />;
      case 'check-out':
        return <CheckCircle size={16} color="#10B981" />;
      case 'care-completed':
        return <CheckCircle size={16} color="#10B981" />;
      case 'medication':
        return <Pill size={16} color="#8B5CF6" />;
      case 'emergency':
        return <AlertCircle size={16} color="#EF4444" />;
      default:
        return <Activity size={16} color="#6B7280" />;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();

    if (isToday) {
      return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  return (
    <Box
      backgroundColor={colors.surfaceSecondary}
      borderRadius={8}
      padding={12}
      style={{
        marginBottom: 8,
        borderLeftWidth: 3,
        borderLeftColor: colors.primary,
      }}
    >
      <HStack>
        <Box style={{ marginRight: 12, justifyContent: 'center' }}>
          {getEventIcon(event.type)}
        </Box>

        <VStack style={{ flex: 1 }}>
          <GText
            fontSize={14}
            fontWeight="500"
            color={colors.textSecondary}
            style={{ marginBottom: 4 }}
          >
            {event.message}
          </GText>

          <HStack>
            <Clock size={12} color={colors.textTertiary} />
            <GText
              fontSize={12}
              color={colors.textTertiary}
              style={{ marginLeft: 4 }}
            >
              {formatTime(event.timestamp)}
            </GText>
          </HStack>
        </VStack>
      </HStack>
    </Box>
  );
}