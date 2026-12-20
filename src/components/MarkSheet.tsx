import React from 'react';
import { View } from 'react-native';
import { Press } from './motion';
import { BigButton, Sheet, SheetHeader, T, tap } from './ui';
import { tint } from './NoteSheet';
import { pointLabel } from '../logic/calc';
import { C } from '../theme';

/** Einzelnote eintragen / ändern – ein Tipp auf die Punkte speichert und schließt */
export function MarkSheet({ visible, onClose, title, subtitle, initial, onSave, onDelete }: {
  visible: boolean; onClose: () => void; title: string; subtitle: string; initial: number | null; onSave: (v: number) => void; onDelete?: () => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <SheetHeader title={title} subtitle={subtitle} onClose={onClose} />
      <T w={600} size={14} color={C.muted} style={{ marginTop: -6 }}>Tippe auf die Punkte, die du bekommen hast.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {Array.from({ length: 16 }, (_, i) => 15 - i).map((p) => {
          const on = initial === p;
          return (
            <Press key={p} accessibilityLabel={`${p} Punkte`} accessibilityState={{ selected: on }} onPress={() => { tap(); onSave(p); onClose(); }}
              style={{ width: '23.3%', flexGrow: 1, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.ink : tint(p) }}>
              <T w={800} size={19} color={on ? '#fff' : C.ink}>{p}</T>
              <T w={700} size={11} color={on ? '#C9CCD8' : C.muted}>{pointLabel(p)}</T>
            </Press>
          );
        })}
      </View>
      {onDelete ? <BigButton label="Note löschen" color="#FDE4E8" textColor={C.red} onPress={() => { onDelete(); onClose(); }} /> : null}
    </Sheet>
  );
}
