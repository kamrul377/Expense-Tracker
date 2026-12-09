// import React, { useMemo, useState } from 'react';
// import { Modal, Text, TouchableOpacity, View } from 'react-native';
// import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
// import Screen from '../components/Screen';
// import { Button, Card, Input, ProgressBar } from '../components/ui';
// import { useData } from '../context/DataContext';
// import { useAuth } from '../context/AuthContext';
// import { radius } from '../constants/theme';
// import { formatMoney, monthLabel, sameMonth } from '../utils/format';
// import CustomAlert from '../components/CustomAlert';

// export default function BudgetsScreen() {
//   const { transactions, budgets, categoriesOfType, symbol, setBudget, removeBudget } = useData();
//   const { colors } = useAuth(); // Dynamic colors hook theke niya holo

//   const [editing, setEditing] = useState(null); // { id, name }
//   const [value, setValue] = useState('');

//   // Custom Alert State
//   const [alertData, setAlertData] = useState({
//     visible: false,
//     title: '',
//     message: '',
//     type: 'warning',
//   });

//   const showAlert = (title, message, type = 'warning') => {
//     setAlertData({ visible: true, title, message, type });
//   };

//   const spent = useMemo(() => {
//     const now = new Date();
//     const map = { overall: 0 };
//     transactions.forEach((t) => {
//       if (t.type !== 'expense' || !sameMonth(t.date, now)) return;
//       map.overall += t.amount;
//       map[t.categoryId] = (map[t.categoryId] || 0) + t.amount;
//     });
//     return map;
//   }, [transactions]);

//   const open = (id, name) => {
//     setEditing({ id, name });
//     setValue(budgets[id] ? String(budgets[id]) : '');
//   };

//   const save = () => {
//     const n = parseFloat(value);
//     if (isNaN(n) || n <= 0) {
//       return showAlert('Invalid amount', 'Enter a valid budget amount.', 'warning');
//     }
//     setBudget(editing.id, n);
//     setEditing(null);
//   };

//   const remove = () => {
//     removeBudget(editing.id);
//     setEditing(null);
//   };

//   const row = (id, name, icon, color) => {
//     const limit = budgets[id];
//     const s = spent[id] || 0;
//     const ratio = limit ? s / limit : 0;
//     const barColor = ratio > 1 ? colors.expense : ratio > 0.8 ? colors.warn : colors.income;
//     return (
//       <TouchableOpacity key={id} activeOpacity={0.8} onPress={() => open(id, name)}>
//         <Card>
//           <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: limit ? 10 : 0 }}>
//             <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: color + '26', alignItems: 'center', justifyContent: 'center' }}>
//               <Icon name={icon} size={20} color={color} />
//             </View>
//             <View style={{ flex: 1, marginLeft: 12 }}>
//               <Text style={{ color: colors.text, fontWeight: '600', fontSize: 15 }}>{name}</Text>
//               <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
//                 {limit ? `${formatMoney(s, symbol)} of ${formatMoney(limit, symbol)}` : `Spent ${formatMoney(s, symbol)} · tap to set budget`}
//               </Text>
//             </View>
//             <Icon name="pencil-outline" size={18} color={colors.dim} />
//           </View>
//           {limit ? (
//             <>
//               <ProgressBar value={ratio} color={barColor} />
//               <Text style={{ color: barColor, fontSize: 12, marginTop: 6 }}>
//                 {ratio > 1
//                   ? `Over by ${formatMoney(s - limit, symbol)}`
//                   : `${formatMoney(limit - s, symbol)} left (${(ratio * 100).toFixed(0)}% used)`}
//               </Text>
//             </>
//           ) : null}
//         </Card>
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <Screen>
//       <Text style={{ color: colors.muted, marginBottom: 12, fontWeight: '600' }}>{monthLabel(new Date())} · tap a card to set a monthly limit</Text>
//       {row('overall', 'Overall Budget', 'wallet', colors.primaryLight)}
//       <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', marginVertical: 8 }}>By category</Text>
//       {categoriesOfType('expense').map((c) => row(c.id, c.name, c.icon, c.color))}

//       <Modal visible={!!editing} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
//         <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 }}>
//           <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 20, borderWidth: 1, borderColor: colors.border }}>
//             <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: 14 }}>
//               Monthly budget · {editing?.name}
//             </Text>
//             <Input label={`Limit (${symbol})`} keyboardType="decimal-pad" value={value} onChangeText={setValue} placeholder="e.g. 5000" />
//             <Button title="Save" onPress={save} />
//             {editing && budgets[editing.id] ? <Button title="Remove budget" variant="danger" onPress={remove} style={{ marginTop: 10 }} /> : null}
//             <Button title="Cancel" variant="secondary" onPress={() => setEditing(null)} style={{ marginTop: 10 }} />
//           </View>
//         </View>
//       </Modal>

//       {/* Custom Animated Alert Modal */}
//       <CustomAlert
//         visible={alertData.visible}
//         title={alertData.title}
//         message={alertData.message}
//         type={alertData.type}
//         onClose={() => setAlertData({ ...alertData, visible: false })}
//       />
//     </Screen>
//   );
// }






import React, { useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import Screen from '../components/Screen';
import { Button, Input } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatMoney, monthLabel, sameMonth } from '../utils/format';
import { useKeyboardInset } from '../hooks/useKeyboardInset';
import CustomAlert from '../components/CustomAlert';

const QUICK_LIMITS = [1000, 2000, 5000, 10000, 20000];
const MAX_SLICES = 5;

// 1200 -> 1.2k, 2500000 -> 2.5M
const compact = (n) => {
  const v = Math.abs(n);
  if (v >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}k`;
  return String(Math.round(n));
};

export default function BudgetsScreen() {
  const { transactions, budgets, categoriesOfType, symbol, setBudget, removeBudget } = useData();
  const { colors } = useAuth();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [editing, setEditing] = useState(null); // { id, name, icon, color }
  const [value, setValue] = useState('');
  const [chartMode, setChartMode] = useState('spent'); // 'spent' | 'budget'
  const [alertData, setAlertData] = useState({ visible: false, title: '', message: '', type: 'warning' });

  const okColor = colors.income || '#059669';
  const warnColor = colors.warn || '#F59E0B';
  const badColor = colors.expense || '#DC2626';

  const showAlert = (title, message, type = 'warning') => setAlertData({ visible: true, title, message, type });

  const spent = useMemo(() => {
    const now = new Date();
    const map = { overall: 0 };
    transactions.forEach((t) => {
      if (t.type !== 'expense' || !sameMonth(t.date, now)) return;
      map.overall += t.amount;
      map[t.categoryId] = (map[t.categoryId] || 0) + t.amount;
    });
    return map;
  }, [transactions]);

  const categories = categoriesOfType('expense');

  const open = (item) => {
    setEditing(item);
    setValue(budgets[item.id] ? String(budgets[item.id]) : '');
  };

  const save = () => {
    const n = parseFloat(value);
    if (isNaN(n) || n <= 0) return showAlert('Invalid amount', 'Enter a valid budget amount.', 'warning');
    setBudget(editing.id, n);
    setEditing(null);
  };

  const remove = () => {
    removeBudget(editing.id);
    setEditing(null);
  };

  const statusOf = (ratio) =>
    ratio > 1
      ? { color: badColor, label: 'Over budget' }
      : ratio > 0.8
        ? { color: warnColor, label: 'Almost there' }
        : { color: okColor, label: 'On track' };

  const overallLimit = budgets.overall;
  const overallSpent = spent.overall || 0;
  const overallRatio = overallLimit ? overallSpent / overallLimit : 0;
  const overall = statusOf(overallRatio);
  const setCount = categories.filter((c) => budgets[c.id]).length;

  // pie data: spending share or budget allocation, top slices + "Other"
  const pie = useMemo(() => {
    const raw = categories
      .map((c) => ({ id: c.id, name: c.name, color: c.color, value: chartMode === 'spent' ? spent[c.id] || 0 : budgets[c.id] || 0 }))
      .filter((x) => x.value > 0)
      .sort((a, b) => b.value - a.value);
    const top = raw.slice(0, MAX_SLICES);
    const rest = raw.slice(MAX_SLICES).reduce((sum, x) => sum + x.value, 0);
    if (rest > 0) top.push({ id: 'other', name: 'Other', color: colors.dim, value: rest });
    const total = top.reduce((sum, x) => sum + x.value, 0);
    return { slices: top, total };
  }, [categories, spent, budgets, chartMode, colors.dim]);

  return (
    <Screen>
      <Text style={styles.month}>{monthLabel(new Date())}</Text>

      {/* ---------- Overall ---------- */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => open({ id: 'overall', name: 'Overall budget', icon: 'wallet-outline', color: colors.primaryLight || colors.primary })}
        style={styles.hero}
      >
        <View style={styles.heroTop}>
          <Text style={styles.heroTitle}>Overall budget</Text>
          {overallLimit ? (
            <View style={[styles.pill, { backgroundColor: overall.color + '1F' }]}>
              <Text style={[styles.pillText, { color: overall.color }]}>{overall.label}</Text>
            </View>
          ) : (
            <View style={styles.setBtn}>
              <Icon name="plus" size={14} color={colors.primary} />
              <Text style={styles.setBtnText}>Set limit</Text>
            </View>
          )}
        </View>

        <View style={styles.heroBody}>
          <Donut
            size={116}
            stroke={12}
            track={colors.border}
            segments={overallLimit ? [{ value: Math.min(overallRatio, 1), color: overall.color }] : []}
            total={1}
            rounded
          >
            <Text style={styles.ringPct}>{overallLimit ? `${(overallRatio * 100).toFixed(0)}%` : '--'}</Text>
            <Text style={styles.ringLabel}>used</Text>
          </Donut>

          <View style={styles.heroStats}>
            <HeroStat styles={styles} label="Spent" value={formatMoney(overallSpent, symbol)} color={colors.text} />
            <HeroStat styles={styles} label="Budget" value={overallLimit ? formatMoney(overallLimit, symbol) : 'Not set'} color={colors.text} />
            <HeroStat
              styles={styles}
              label={overallRatio > 1 ? 'Over by' : 'Left'}
              value={overallLimit ? formatMoney(Math.abs(overallLimit - overallSpent), symbol) : '--'}
              color={overallLimit ? overall.color : colors.dim}
            />
          </View>
        </View>
      </TouchableOpacity>

      {/* ---------- Pie chart ---------- */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Breakdown</Text>
          <View style={styles.toggle}>
            {[
              { key: 'spent', label: 'Spending' },
              { key: 'budget', label: 'Budgets' },
            ].map((o) => {
              const on = chartMode === o.key;
              return (
                <TouchableOpacity
                  key={o.key}
                  activeOpacity={0.8}
                  onPress={() => setChartMode(o.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={[styles.toggleBtn, on && { backgroundColor: colors.primary }]}
                >
                  <Text style={[styles.toggleText, { color: on ? '#FFFFFF' : colors.muted }]}>{o.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {pie.total > 0 ? (
          <View style={styles.pieBody}>
            <Donut size={150} stroke={26} track={colors.border} segments={pie.slices} total={pie.total}>
              <Text style={styles.pieTotal}>{symbol}{compact(pie.total)}</Text>
              <Text style={styles.ringLabel}>{chartMode === 'spent' ? 'spent' : 'allocated'}</Text>
            </Donut>
            <View style={styles.legend}>
              {pie.slices.map((s) => (
                <View key={s.id} style={styles.legendRow}>
                  <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                  <Text style={styles.legendName} numberOfLines={1}>{s.name}</Text>
                  <Text style={styles.legendPct}>{((s.value / pie.total) * 100).toFixed(0)}%</Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.emptyChart}>
            <Icon name="chart-donut" size={32} color={colors.dim} />
            <Text style={styles.emptyTitle}>{chartMode === 'spent' ? 'No spending yet' : 'No category budgets yet'}</Text>
            <Text style={styles.emptySub}>
              {chartMode === 'spent'
                ? 'Your expenses this month will appear here.'
                : 'Set a budget for a category to see how you split it.'}
            </Text>
          </View>
        )}
      </View>

      {/* ---------- By category ---------- */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>By category</Text>
        <Text style={styles.sectionCount}>{setCount} of {categories.length} set</Text>
      </View>

      <View style={styles.group}>
        {categories.map((c, index) => {
          const limit = budgets[c.id];
          const s = spent[c.id] || 0;
          const ratio = limit ? s / limit : 0;
          const st = statusOf(ratio);
          return (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.7}
              onPress={() => open({ id: c.id, name: c.name, icon: c.icon, color: c.color })}
              style={[styles.row, index > 0 && styles.rowDivider]}
            >
              <View style={styles.rowTop}>
                <View style={[styles.rowIcon, { backgroundColor: c.color + '22' }]}>
                  <Icon name={c.icon} size={20} color={c.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowName} numberOfLines={1}>{c.name}</Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {limit
                      ? `${formatMoney(s, symbol)} of ${formatMoney(limit, symbol)}`
                      : s > 0
                        ? `Spent ${formatMoney(s, symbol)}`
                        : 'No budget set'}
                  </Text>
                </View>
                {limit ? (
                  <View style={[styles.pill, { backgroundColor: st.color + '1F' }]}>
                    <Text style={[styles.pillText, { color: st.color }]}>{(ratio * 100).toFixed(0)}%</Text>
                  </View>
                ) : (
                  <View style={styles.setBtn}>
                    <Icon name="plus" size={14} color={colors.primary} />
                    <Text style={styles.setBtnText}>Set</Text>
                  </View>
                )}
              </View>
              {limit ? (
                <>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${Math.min(ratio, 1) * 100}%`, backgroundColor: st.color }]} />
                  </View>
                  <Text style={[styles.rowNote, { color: ratio > 1 ? badColor : colors.muted }]}>
                    {ratio > 1 ? `Over by ${formatMoney(s - limit, symbol)}` : `${formatMoney(limit - s, symbol)} left`}
                  </Text>
                </>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ---------- Edit sheet ---------- */}
      <SheetModal styles={styles} visible={!!editing} onClose={() => setEditing(null)}>
        {editing && (
          <>
            <View style={styles.sheetHead}>
              <View style={[styles.sheetIcon, { backgroundColor: editing.color + '22' }]}>
                <Icon name={editing.icon} size={22} color={editing.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle} numberOfLines={1}>{editing.name}</Text>
                <Text style={styles.sheetSub}>Monthly spending limit</Text>
              </View>
              <TouchableOpacity onPress={() => setEditing(null)} hitSlop={10} accessibilityLabel="Close" style={styles.closeBtn}>
                <Icon name="close" size={18} color={colors.muted} />
              </TouchableOpacity>
            </View>

            <Input label={`Limit (${symbol})`} keyboardType="decimal-pad" value={value} onChangeText={setValue} placeholder="e.g. 5000" />

            <View style={styles.quickRow}>
              {QUICK_LIMITS.map((q) => (
                <TouchableOpacity key={q} activeOpacity={0.8} onPress={() => setValue(String(q))} style={styles.quickChip}>
                  <Text style={styles.quickText}>{q.toLocaleString('en-US')}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button title="Save budget" onPress={save} />
            {budgets[editing.id] ? <Button title="Remove budget" variant="danger" onPress={remove} style={styles.gap} /> : null}
            <Button title="Cancel" variant="secondary" onPress={() => setEditing(null)} style={styles.gap} />
          </>
        )}
      </SheetModal>

      <CustomAlert
        visible={alertData.visible}
        title={alertData.title}
        message={alertData.message}
        type={alertData.type}
        onClose={() => setAlertData({ ...alertData, visible: false })}
      />
    </Screen>
  );
}

/* ---------- small components ---------- */

// Donut / ring chart drawn with SVG circles. `children` sit in the centre.
function Donut({ size, stroke, track, segments, total, rounded, children }) {
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const center = size / 2;
  const gap = segments.length > 1 ? 3 : 0;
  let offset = 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          <Circle cx={center} cy={center} r={r} stroke={track} strokeWidth={stroke} fill="none" />
          {segments.map((s, i) => {
            const len = Math.max(0, (s.value / total) * C - gap);
            const el = (
              <Circle
                key={s.id || i}
                cx={center}
                cy={center}
                r={r}
                stroke={s.color}
                strokeWidth={stroke}
                fill="none"
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
                strokeLinecap={rounded ? 'round' : 'butt'}
              />
            );
            offset += (s.value / total) * C;
            return el;
          })}
        </G>
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
      </View>
    </View>
  );
}

const HeroStat = ({ styles, label, value, color }) => (
  <View style={styles.heroStat}>
    <Text style={styles.heroStatLabel}>{label}</Text>
    <Text style={[styles.heroStatValue, { color }]} numberOfLines={1}>{value}</Text>
  </View>
);

// Bottom sheet that rises above the keyboard
function SheetModal({ styles, visible, onClose, children }) {
  const ref = useRef(null);
  const { inset, onLayout } = useKeyboardInset(ref);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View ref={ref} collapsable={false} onLayout={onLayout} style={[styles.overlay, { paddingBottom: inset }]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    month: { color: colors.muted, fontSize: 13, fontWeight: '600', marginBottom: 12 },

    // overall card
    hero: {
      backgroundColor: colors.card,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginBottom: 14,
    },
    heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    heroTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
    heroBody: { flexDirection: 'row', alignItems: 'center', gap: 18 },
    heroStats: { flex: 1, gap: 10 },
    heroStat: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    heroStatLabel: { color: colors.muted, fontSize: 12, fontWeight: '600' },
    heroStatValue: { fontSize: 14, fontWeight: '800', maxWidth: '65%' },
    ringPct: { color: colors.text, fontSize: 24, fontWeight: '800' },
    ringLabel: { color: colors.muted, fontSize: 11, fontWeight: '600', marginTop: 1 },

    pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    pillText: { fontSize: 11, fontWeight: '700' },
    setBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.primary + '55',
    },
    setBtnText: { color: colors.primary, fontSize: 12, fontWeight: '700' },

    // chart card
    card: {
      backgroundColor: colors.card,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginBottom: 24,
    },
    cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
    toggle: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: 12, padding: 3, borderWidth: 1, borderColor: colors.border },
    toggleBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 9 },
    toggleText: { fontSize: 12, fontWeight: '700' },
    pieBody: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    pieTotal: { color: colors.text, fontSize: 20, fontWeight: '800' },
    legend: { flex: 1, gap: 9 },
    legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendName: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' },
    legendPct: { color: colors.muted, fontSize: 12, fontWeight: '700' },
    emptyChart: { alignItems: 'center', paddingVertical: 20, paddingHorizontal: 12 },
    emptyTitle: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 8 },
    emptySub: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 4, lineHeight: 18 },

    // category list
    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, paddingHorizontal: 4 },
    sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
    sectionCount: { color: colors.muted, fontSize: 12, fontWeight: '600' },
    group: {
      backgroundColor: colors.card,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      marginBottom: 12,
    },
    row: { paddingHorizontal: 14, paddingVertical: 13 },
    rowDivider: { borderTopWidth: 1, borderTopColor: colors.border },
    rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    rowName: { color: colors.text, fontSize: 15, fontWeight: '600' },
    rowSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
    rowNote: { fontSize: 12, marginTop: 6 },
    barTrack: { height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden', marginTop: 12 },
    barFill: { height: '100%', borderRadius: 3 },

    // sheet
    overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: colors.border,
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 24,
    },
    handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 16 },
    sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
    sheetIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    sheetTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
    sheetSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
    closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
    quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    quickChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 12,
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    quickText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
    gap: { marginTop: 10 },
  });