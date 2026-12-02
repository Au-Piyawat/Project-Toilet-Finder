import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import TextField from '../common/TextField';
import Button from '../common/Button';
import { colors, fontSize, radius, spacing } from '../../theme';
import { DEFAULT_REGION } from '../../constants/map';
import { toCoordinate } from '../../utils/distance';

const ZOOM = { latitudeDelta: 0.005, longitudeDelta: 0.005 };

// เลือกพิกัดห้องน้ำ: พิมพ์เอง / แตะบนแผนที่ / ลากหมุด / ใช้ตำแหน่งปัจจุบัน
// latitude, longitude เป็นข้อความ (เพื่อให้พิมพ์แก้ในช่องได้)
export default function LocationPicker({ latitude, longitude, onChange }) {
  const mapRef = useRef(null);
  const [locating, setLocating] = useState(false);

  const coordinate = toCoordinate({ latitude, longitude });
  const initialRegion = coordinate ? { ...coordinate, ...ZOOM } : DEFAULT_REGION;

  const setPoint = (lat, lng, { moveMap = false } = {}) => {
    onChange({ latitude: lat.toFixed(6), longitude: lng.toFixed(6) });
    if (moveMap) {
      mapRef.current?.animateToRegion({ latitude: lat, longitude: lng, ...ZOOM }, 400);
    }
  };

  const useCurrentLocation = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('ไม่ได้รับอนุญาต', 'กรุณาอนุญาตให้เข้าถึงตำแหน่ง');
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      setPoint(position.coords.latitude, position.coords.longitude, { moveMap: true });
    } catch (e) {
      Alert.alert('เกิดข้อผิดพลาด', e.message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <View>
      <Text style={styles.hint}>แตะบนแผนที่ ลากหมุด หรือใช้ตำแหน่งปัจจุบัน</Text>

      <View style={styles.mapWrapper}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={initialRegion}
          onPress={(e) => setPoint(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude)}
        >
          {coordinate ? (
            <Marker
              coordinate={coordinate}
              draggable
              title="ตำแหน่งห้องน้ำ"
              onDragEnd={(e) =>
                setPoint(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude)
              }
            />
          ) : null}
        </MapView>
      </View>

      <Button
        title="ใช้ตำแหน่งปัจจุบัน"
        icon="navigate-outline"
        variant="secondary"
        size="sm"
        loading={locating}
        onPress={useCurrentLocation}
        style={styles.button}
      />

      <View style={styles.row}>
        <TextField
          label="Latitude"
          containerStyle={styles.half}
          keyboardType="numeric"
          value={latitude}
          onChangeText={(text) => onChange({ latitude: text, longitude })}
        />
        <TextField
          label="Longitude"
          containerStyle={styles.half}
          keyboardType="numeric"
          value={longitude}
          onChangeText={(text) => onChange({ latitude, longitude: text })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  mapWrapper: {
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  map: {
    width: '100%',
    height: 220,
  },
  button: {
    marginTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    marginHorizontal: -spacing.xs,
  },
  half: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
});
