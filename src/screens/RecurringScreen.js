import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import Screen from '../components/Screen';
import { Button, EmptyState, Input, Segmented } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { PAYMENT_METHODS } from '../constants/categories';

const listRef = () => collection(db, 'users', auth.currentUser.uid, 'recurring');

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

// day 31 becomes the last day in shorter months
const dateFor = (year, month, day) =>
  new Date(year, month, Math.min(day, new Date(year, month + 1, 0).getDate()), 12);

// old entries only have `day`, new ones have `days`
const daysOf = (item) => (Array.isArray(item.days) && item.days.length ? item.days : [item.day || 1]);

// first selected date strictly after `from` (or on/after the start of `from` when inclusive)
const nextAfter = (days, from, inclusive = false) => {
  const sorted = [...days].sort((a, b) => a - b);
  const limit = new Date(from);
  if (inclusive) limit.setHours(0, 0, 0, 0);
  for (let m = 0; m < 3; m++) {
    for (const d of sorted) {
      const cand = dateFor(from.getFullYear(), from.getMonth() + m, d);
      if (inclusive ? cand >= limit : cand > limit) return cand;
    }
  }
  return dateFor(from.getFullYear(), from.getMonth() + 1, sorted[0]);
};

const toTransaction = (item, date) => ({
  type: item.type,
  amount: item.amount,
  title: item.title,
  categoryId: item.categoryId,
  categoryName: item.categoryName || item.category,
  paymentMethod: item.paymentMethod || 'Cash',
  date,
});

let running = false;

// adds every due entry, including dates missed while the app was closed
export async function runRecurring(addTransaction) {
  if (running || !auth.currentUser) return;
  running = true;
  try {
    const snap = await getDocs(listRef());
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    for (const d of snap.docs) {
      const item = d.data();
      const days = daysOf(item);
      let next = new Date(item.nextDate);
      while (next <= endOfToday) {
        await addTransaction(toTransaction(item, next));
        next = nextAfter(days, next);
        await updateDoc(d.ref, { nextDate: next.toISOString() });
      }
    }
  } catch (e) {
    console.log('recurring error:', e);
  } finally {
    running = false;
  }
}

export default function RecurringScreen() {
  const { colors } = useAuth();
  const { addTransaction, categoriesOfType, getCategory, symbol } = useData();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [items, setItems] = useState([]);
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('food');
  const [method, setMethod] = useState('Cash');
  const [days, setDays] = useState([1]);
  const [busy, setBusy] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        listRef(),
        (snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (e) => Alert.alert('Error', e.message)
      ),
    []
  );

  const incomeColor = colors.income || '#059669';
  const expenseColor = colors.expense || '#DC2626';
  const accent = type === 'income' ? incomeColor : expenseColor;

  // same list as the Add Transaction screen: default + your custom categories
  const cats = categoriesOfType(type);

  const changeType = (t) => {
    if (t === type) return;
    setType(t);
    setCategoryId(t === 'income' ? 'salary' : 'food');
  };

  const toggleDay = (d) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => a - b)));

  const add = async () => {
    const value = parseFloat(amount);
    if (!title.trim() || !(value > 0)) {
      return Alert.alert('Missing info', 'Enter a title and a valid amount.');
    }
    if (days.length === 0) {
      return Alert.alert('Select dates', 'Pick at least one date of the month.');
    }
    const cat = getCategory(categoryId);
    setBusy(true);
    try {
      await addDoc(listRef(), {
        type,
        title: title.trim(),
        amount: value,
        categoryId,
        categoryName: cat.name,
        paymentMethod: method,
        days,
        nextDate: nextAfter(days, new Date(), true).toISOString(),
      });
      setTitle('');
      setAmount('');
      setDays([1]);
      await runRecurring(addTransaction);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
    setBusy(false);
  };

  const remove = (item) =>
    Alert.alert('Delete', `Stop repeating "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteDoc(doc(listRef(), item.id)).catch((e) => Alert.alert('Error', e.message)),
      },
    ]);

  return (
    <Screen>
      <Text style={styles.sectionTitle}>New recurring entry</Text>
      <View style={styles.card}>
        <Segmented
          value={type}
          onChange={changeType}
          options={[
            { value: 'expense', label: 'Expense', color: expenseColor },
            { value: 'income', label: 'Income', color: incomeColor },
          ]}
        />

        <Input label="Title" value={title} onChangeText={setTitle} placeholder="e.g. House rent" />

        <Text style={styles.label}>Amount</Text>
        <View style={[styles.amountBox, { borderColor: accent + '55' }]}>
          <Text style={[styles.symbol, { color: accent }]}>{symbol}</Text>
          <TextInput
            value={amount}
            onChangeText={(t) => setAmount(t.replace(/,/g, '.').replace(/[^0-9.]/g, ''))}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={colors.dim}
            selectionColor={accent}
            style={styles.amountInput}
          />
        </View>

        <Text style={styles.label}>Category</Text>
        <View style={styles.catGrid}>
          {cats.map((c) => {
            const on = categoryId === c.id;
            return (
              <TouchableOpacity key={c.id} activeOpacity={0.8} onPress={() => setCategoryId(c.id)} style={styles.catItem}>
                <View
                  style={[
                    styles.catCircle,
                    { backgroundColor: on ? c.color : c.color + '22', borderColor: on ? c.color : 'transparent' },
                  ]}
                >
                  <Icon name={c.icon} size={20} color={on ? '#FFFFFF' : c.color} />
                </View>
                <Text
                  numberOfLines={1}
                  style={[styles.catLabel, { color: on ? colors.text : colors.muted, fontWeight: on ? '700' : '500' }]}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Payment method</Text>
        <View style={styles.chipRow}>
          {PAYMENT_METHODS.map((m) => {
            const on = method === m;
            return (
              <TouchableOpacity
                key={m}
                activeOpacity={0.8}
                onPress={() => setMethod(m)}
                style={[styles.chip, on && { backgroundColor: accent + '1F', borderColor: accent }]}
              >
                <Text style={[styles.chipText, { color: on ? accent : colors.muted }]}>{m}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.labelRow}>
          <Text style={[styles.label, { marginTop: 0, marginBottom: 0 }]}>Repeat on these dates</Text>
          <Text style={[styles.selectedCount, { color: accent }]}>{days.length} selected</Text>
        </View>
        <View style={styles.dayGrid}>
          {DAYS.map((d) => {
            const on = days.includes(d);
            return (
              <TouchableOpacity
                key={d}
                activeOpacity={0.8}
                onPress={() => toggleDay(d)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={styles.dayCell}
              >
                <View style={[styles.dayInner, on && { backgroundColor: accent, borderColor: accent }]}>
                  <Text style={[styles.dayText, { color: on ? '#FFFFFF' : colors.text }]}>{d}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.hint}>
          {days.length > 0
            ? `Added automatically on ${days.join(', ')} of every month. Dates like 31 use the last day in shorter months.`
            : 'Tap the dates when this should be added.'}
        </Text>

        <Button title="Add recurring entry" onPress={add} loading={busy} />
      </View>

      <Text style={styles.sectionTitle}>Your recurring entries</Text>
      {items.length === 0 ? (
        <EmptyState icon="calendar-sync" title="No recurring entries" subtitle="Add rent, salary or bills above." />
      ) : (
        items.map((item) => {
          const cat = getCategory(item.categoryId);
          const isIncome = item.type === 'income';
          const tint = isIncome ? incomeColor : expenseColor;
          return (
            <View key={item.id} style={[styles.card, styles.itemRow]}>
              <View style={[styles.itemIcon, { backgroundColor: (cat?.color || tint) + '22' }]}>
                <Icon name={cat?.icon || 'calendar-sync'} size={20} color={cat?.color || tint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.sub} numberOfLines={1}>Every month on {daysOf(item).join(', ')}</Text>
                <Text style={styles.sub}>Next: {new Date(item.nextDate).toDateString()}</Text>
              </View>
              <Text style={[styles.itemTitle, { color: tint }]}>
                {isIncome ? '+' : '-'}{symbol}{item.amount}
              </Text>
              <TouchableOpacity onPress={() => remove(item)} hitSlop={10} accessibilityLabel="Delete">
                <Icon name="trash-can-outline" size={20} color={colors.dim} />
              </TouchableOpacity>
            </View>
          );
        })
      )}
    </Screen>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 10 },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      marginBottom: 16,
    },
    label: { color: colors.muted, fontSize: 13, fontWeight: '600', marginTop: 14, marginBottom: 8 },
    labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 8 },
    selectedCount: { fontSize: 12, fontWeight: '700' },

    amountBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.bg,
      borderRadius: 12,
      borderWidth: 1.5,
      paddingHorizontal: 14,
    },
    symbol: { fontSize: 20, fontWeight: '700', marginRight: 6 },
    amountInput: { flex: 1, color: colors.text, fontSize: 20, fontWeight: '700', paddingVertical: 12 },

    catGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
    catItem: { width: '25%', alignItems: 'center', paddingHorizontal: 4, marginBottom: 12 },
    catCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
    catLabel: { fontSize: 11, marginTop: 5, textAlign: 'center' },

    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipText: { fontSize: 12, fontWeight: '600' },

    dayGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -2 },
    dayCell: { width: `${100 / 7}%`, padding: 2 },
    dayInner: {
      height: 38,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    dayText: { fontSize: 13, fontWeight: '600' },
    hint: { color: colors.dim, fontSize: 12, lineHeight: 17, marginTop: 8, marginBottom: 16 },

    itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
    itemIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    itemTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
    sub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  });