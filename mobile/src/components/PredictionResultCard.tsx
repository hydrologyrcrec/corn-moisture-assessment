import { useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'

import { ImagePrediction } from '@/src/types/image'

type CardAction =
  | 'add-description'
  | 'edit-description'
  | 'delete-description'
  | 'delete-image'

type Props = {
  item: ImagePrediction
  onAction?: (action: CardAction, item: ImagePrediction) => void
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

function formatPrediction(value: number | null) {
  if (value === null || value === undefined) return 'Not ready'
  return `${value.toFixed(2)}%`
}

export default function PredictionResultCard({ item, onAction }: Props) {
  const [menuVisible, setMenuVisible] = useState(false)
  const hasDescription = Boolean(item.image_desc?.trim())

  function handleAction(action: CardAction) {
    setMenuVisible(false)
    onAction?.(action, item)
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 12,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
        gap: 12,
        position: 'relative',
      }}
    >
      <Pressable
        onPress={() => setMenuVisible((prev) => !prev)}
        style={{
          position: 'absolute',
          top: 8,
          right: 8,
          width: 32,
          height: 32,
          borderRadius: 16,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: '800' }}>⋮</Text>
      </Pressable>

      {menuVisible && (
        <View
          style={{
            position: 'absolute',
            top: 42,
            right: 8,
            backgroundColor: '#fff',
            borderRadius: 12,
            paddingVertical: 6,
            width: 180,
            shadowColor: '#000',
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 8,
            zIndex: 20,
          }}
        >
          <MenuItem
            label="Add Description"
            disabled={hasDescription}
            onPress={() => handleAction('add-description')}
          />
          <MenuItem
            label="Edit Description"
            disabled={!hasDescription}
            onPress={() => handleAction('edit-description')}
          />
          <MenuItem
            label="Delete Description"
            disabled={!hasDescription}
            danger
            onPress={() => handleAction('delete-description')}
          />
          <MenuItem
            label="Delete Image"
            danger
            onPress={() => handleAction('delete-image')}
          />
        </View>
      )}

      <View
        style={{
          width: 120,
          height: 120,
          backgroundColor: '#f2f2f2',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        {item.image_url ? (
          <Image
            source={{ uri: item.image_url }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: '#777', fontSize: 12 }}>No image</Text>
          </View>
        )}
      </View>

      <View style={{ flex: 1, justifyContent: 'center', paddingRight: 28 }}>
        <Text style={{ fontWeight: '700', fontSize: 16 }}>
          Image ID:{' '}
          <Text style={{ fontWeight: '500', fontSize: 16 }}>
            {item.image_id}
          </Text>
        </Text>

        <Text style={{ marginTop: 6, fontSize: 12 }}>
          Date: {formatDate(item.created_at)}
        </Text>

        <Text style={{ marginTop: 4, fontSize: 12 }}>
          Status: {item.status}
        </Text>

        <Text style={{ marginTop: 4, fontSize: 14, fontWeight: '700' }}>
          Moisture: {formatPrediction(item.prediction)}
        </Text>

        {hasDescription && (
          <Text style={{ marginTop: 8, fontSize: 13, color: '#334155' }}>
            Description: {item.image_desc}
          </Text>
        )}
      </View>
    </View>
  )
}

function MenuItem({
  label,
  disabled,
  danger,
  onPress,
}: {
  label: string
  disabled?: boolean
  danger?: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={{
        paddingVertical: 10,
        paddingHorizontal: 14,
        opacity: disabled ? 0.35 : 1,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: '600',
          color: danger ? '#dc2626' : '#111827',
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}
