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
  isMenuVisible: boolean
  onToggleMenu: () => void
}

const icons = {
  'add-description': require('@/assets/images/add-description.png'),
  'edit-description': require('@/assets/images/edit-description.png'),
  'delete-description': require('@/assets/images/delete-description.png'),
  'delete-image': require('@/assets/images/delete-image.png'),
}

type IconId = keyof typeof icons

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

function formatPrediction(value: number | null) {
  if (value === null || value === undefined) return 'Not ready'
  return `${value.toFixed(2)}%`
}

export default function PredictionResultCard({
  item,
  onAction,
  isMenuVisible,
  onToggleMenu,
}: Props) {
  const hasDescription = Boolean(item.image_desc?.trim())

  function handleAction(action: CardAction) {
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
        elevation: isMenuVisible ? 999 : 3,
        zIndex: isMenuVisible ? 999 : 1,
        gap: 12,
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <Pressable
        onPress={onToggleMenu}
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
        <Image
          source={require('@/assets/images/dots.png')}
          style={{ width: 16, height: 16 }}
        ></Image>
      </Pressable>

      {isMenuVisible && (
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
            elevation: 1000,
            zIndex: 1000,
          }}
        >
          <MenuItem
            id="add-description"
            label="Add Description"
            disabled={hasDescription}
            onPress={() => handleAction('add-description')}
          />
          <MenuItem
            id="edit-description"
            label="Edit Description"
            disabled={!hasDescription}
            onPress={() => handleAction('edit-description')}
          />
          <MenuItem
            id="delete-description"
            label="Delete Description"
            disabled={!hasDescription}
            danger
            onPress={() => handleAction('delete-description')}
          />
          <MenuItem
            id="delete-image"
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
  id,
  label,
  disabled,
  danger,
  onPress,
}: {
  id: IconId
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
        padding: 10,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <Image
          source={icons[id]}
          style={{
            width: 20,
            height: 20,
            marginRight: 8,
          }}
          resizeMode="contain"
        />

        <Text
          style={{
            fontSize: 14,
            fontWeight: '600',
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  )
}
