import { ReactNode } from 'react'
import { Modal, Pressable, Text, TextInput, View } from 'react-native'

type Props = {
  visible: boolean
  title: string
  message?: string
  inputValue?: string
  inputPlaceholder?: string
  showInput?: boolean
  confirmLabel: string
  confirmDanger?: boolean
  loading?: boolean
  children?: ReactNode
  onChangeInput?: (value: string) => void
  onCancel: () => void
  onConfirm: () => void
}

export default function ActionConfirmModal({
  visible,
  title,
  message,
  inputValue,
  inputPlaceholder = 'Add Description',
  showInput = false,
  confirmLabel,
  confirmDanger = false,
  loading = false,
  children,
  onChangeInput,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.75)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View
          style={{
            width: '100%',
            backgroundColor: '#fff',
            borderRadius: 18,
            padding: 18,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: '800', marginBottom: 10 }}>
            {title}
          </Text>

          {message && (
            <Text style={{ fontSize: 15, color: '#475569', marginBottom: 14 }}>
              {message}
            </Text>
          )}

          {showInput && (
            <TextInput
              value={inputValue}
              placeholder={inputPlaceholder}
              multiline
              onChangeText={onChangeInput}
              style={{
                minHeight: 100,
                borderWidth: 1,
                borderColor: '#cbd5e1',
                borderRadius: 12,
                padding: 12,
                textAlignVertical: 'top',
                fontSize: 15,
                marginBottom: 16,
              }}
            />
          )}

          {children}

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 8,
            }}
          >
            <Pressable
              onPress={onCancel}
              disabled={loading}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#cbd5e1',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontWeight: '700' }}>Cancel ✕</Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              disabled={loading}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: confirmDanger ? '#dc2626' : '#111827',
                alignItems: 'center',
                opacity: loading ? 0.6 : 1,
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '800' }}>
                {loading ? 'Please wait...' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
}
