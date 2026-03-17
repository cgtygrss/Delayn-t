import React from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

export interface Quote {
    id: string;
    text: string;
    author: string;
}

interface QuoteCardProps {
    quote: Quote;
    theme: any;
    isDark: boolean;
}

export const QuoteCard = React.memo(({ quote, theme, isDark }: QuoteCardProps) => (
    <Animated.View
        entering={FadeInDown.delay(100).springify()}
        style={[
            styles.quoteCard,
            {
                backgroundColor: isDark ? theme.card : '#FFF8F6',
                borderLeftWidth: 3,
                borderLeftColor: theme.primary,
            }
        ]}
    >
        <Text style={[styles.quoteText, { color: theme.text }]}>"{quote.text}"</Text>
        <Text style={[styles.quoteAuthor, { color: theme.textTertiary }]}>— {quote.author}</Text>
    </Animated.View>
));

const styles = StyleSheet.create({
    quoteCard: {
        padding: 20,
        borderRadius: 16,
        marginVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    quoteText: {
        fontSize: 16,
        fontStyle: 'italic',
        lineHeight: 24,
        marginBottom: 8,
    },
    quoteAuthor: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'right',
    },
});

export default QuoteCard;
