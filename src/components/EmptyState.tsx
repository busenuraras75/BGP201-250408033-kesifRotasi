import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_SIZE } from '../constants/theme';

type EmptyStateProps = {
  icon: string;
  title: string;
  description: string;
};

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 34,
    backgroundColor: COLORS.background,
  },
  iconBox: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderRadius: 25,
    backgroundColor: COLORS.mint,
  },
  icon: {
    fontSize: 36,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.title,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    maxWidth: 290,
    marginTop: 9,
    color: COLORS.muted,
    fontSize: FONT_SIZE.body,
    lineHeight: 22,
    textAlign: 'center',
  },
});
