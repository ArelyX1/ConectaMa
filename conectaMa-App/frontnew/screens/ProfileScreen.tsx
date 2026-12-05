import React, { useState } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { SpringBottomSheet } from '../components/Animations';
import { BottomNavigation } from '../components/BottomNavigation';
import type { MainTab } from '../components/BottomNavigation';
import { DesignCanvas } from '../components/DesignCanvas';
import { TopBar } from '../components/TopBar';
import { actionSheetStyles } from '../components/styles';
import { COLORS, MAIN_DESIGN } from '../theme';
import { profileScreenStyles as styles } from './styles';

type ProfileModal = 'avatar' | 'edit' | 'personal' | 'privacy' | null;

type Props = {
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onEditProfile?: () => void;
  onEditAvatar?: () => void;
  onEditBio?: () => void;
  onPersonalDataPress?: () => void;
  onPrivacyPress?: () => void;
};

export const ProfileScreen = ({
  onTabChange,
  onMenuPress,
  onNotificationsPress,
  onEditProfile,
  onEditAvatar,
  onEditBio,
  onPersonalDataPress,
  onPrivacyPress,
}: Props) => {
  const [modal, setModal] = useState<ProfileModal>(null);
  const [fullName, setFullName] = useState('Nombre y Apellido');
  const [nickname, setNickname] = useState('@Nickname');
  const [bio, setBio] = useState(
    'Soy una mamá responsable y organizada. Me gusta colaborar y compartir experiencias con otras mamitas.'
  );

  return (
    <View style={styles.screen}>
      <DesignCanvas width={MAIN_DESIGN.width} height={MAIN_DESIGN.height}>
        <LinearGradient
          colors={[COLORS.teal, COLORS.teal, COLORS.violet]}
          locations={[0, 0.5, 1]}
          style={styles.hero}
        />

        <TopBar
          activeTab="profile"
          onTabChange={onTabChange}
          onMenuPress={onMenuPress}
          onNotificationsPress={onNotificationsPress}
        />

        <Text style={styles.title}>Mi Perfil</Text>

        <View style={styles.avatar}>
          <Image
            source={require('../../src/assets/Madre.png')}
            style={styles.avatarImage}
            resizeMode="contain"
          />
        </View>

        <Pressable
          onPress={() => {
            setModal('avatar');
            onEditAvatar?.();
          }}
          style={styles.avatarEdit}
          accessibilityRole="button"
          accessibilityLabel="Cambiar foto de perfil"
          hitSlop={6}
        >
          <Ionicons name="pencil" size={13} color={COLORS.teal} />
        </Pressable>

        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.nickname}>{nickname}</Text>

        <Ionicons
          name="shield-checkmark"
          size={14}
          color={COLORS.mint}
          style={styles.verifiedIcon}
        />
        <Text style={styles.verifiedText}>Identidad Verificada</Text>

        <Pressable
          onPress={() => {
            setModal('edit');
            onEditProfile?.();
          }}
          style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Editar perfil"
        >
          <Text style={styles.editText}>Editar</Text>
        </Pressable>

        <Text style={styles.ratingValue}>4.8</Text>
        <Text style={styles.servicesValue}>13</Text>
        <Text style={styles.ratingLabel}>Calificación</Text>
        <Text style={styles.servicesLabel}>Servicios</Text>

        <Text style={styles.sectionTitle}>Sobre mí</Text>

        <Pressable
          onPress={() => {
            setModal('edit');
            onEditBio?.();
          }}
          style={styles.bioEdit}
          accessibilityRole="button"
          accessibilityLabel="Editar sobre mí"
          hitSlop={6}
        >
          <Ionicons name="pencil" size={20} color={COLORS.teal} />
        </Pressable>

        <Text style={styles.bio}>{bio}</Text>

        <Text style={styles.configTitle}>Configuración</Text>

        <Pressable
          onPress={() => {
            setModal('personal');
            onPersonalDataPress?.();
          }}
          style={({ pressed }) => [
            styles.settingsCard,
            styles.settingsCardFirst,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Datos personales"
        >
          <View style={styles.settingsLeftIcon}>
            <Ionicons
              name="person-circle-outline"
              size={32}
              color={COLORS.white}
            />
          </View>
          <Text style={styles.settingsTitle}>Datos Personales</Text>
          <Text style={styles.settingsDescription}>Información de tu cuenta</Text>
          <View style={styles.settingsChevron}>
            <Ionicons name="chevron-forward" size={26} color={COLORS.white} />
          </View>
        </Pressable>

        <Pressable
          onPress={() => {
            setModal('privacy');
            onPrivacyPress?.();
          }}
          style={({ pressed }) => [
            styles.settingsCard,
            styles.settingsCardSecond,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Privacidad y seguridad"
        >
          <View style={styles.settingsLeftIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={32}
              color={COLORS.white}
            />
          </View>
          <Text style={[styles.settingsTitle, styles.settingsTitleWide]}>
            Privacidad y Seguridad
          </Text>
          <View style={styles.settingsChevron}>
            <Ionicons name="chevron-forward" size={26} color={COLORS.white} />
          </View>
        </Pressable>

        <BottomNavigation activeTab="profile" onChange={onTabChange} />
      </DesignCanvas>

      <SpringBottomSheet
        visible={modal !== null}
        onClose={() => setModal(null)}
      >
        {modal === 'avatar' && (
          <>
            <Text style={actionSheetStyles.title}>Foto de Perfil</Text>
            <Pressable
              onPress={() => {
                setModal(null);
                Alert.alert('Cámara', 'Foto de perfil actualizada.');
              }}
              style={actionSheetStyles.optionBtn}
            >
              <Text style={actionSheetStyles.optionText}>Tomar fotografía</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setModal(null);
                Alert.alert('Galería', 'Imagen seleccionada desde galería.');
              }}
              style={actionSheetStyles.optionBtn}
            >
              <Text style={actionSheetStyles.optionText}>
                Elegir de la galería
              </Text>
            </Pressable>
          </>
        )}

        {modal === 'edit' && (
          <>
            <Text style={actionSheetStyles.title}>Editar Perfil</Text>
            <Text style={actionSheetStyles.label}>Nombre completo</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              style={actionSheetStyles.input}
            />
            <Text style={actionSheetStyles.label}>Nombre de usuario</Text>
            <TextInput
              value={nickname}
              onChangeText={setNickname}
              maxLength={20}
              style={actionSheetStyles.input}
            />
            <Text style={actionSheetStyles.label}>Sobre mí</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              multiline
              style={actionSheetStyles.textArea}
            />
            <Pressable
              onPress={() => setModal(null)}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>
                Guardar Cambios
              </Text>
            </Pressable>
          </>
        )}

        {modal === 'personal' && (
          <>
            <Text style={actionSheetStyles.title}>Datos Personales</Text>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Documento</Text>
              <Text style={actionSheetStyles.infoVal}>DNI • 7234****</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Correo</Text>
              <Text style={actionSheetStyles.infoVal}>usuario@conectama.pe</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Ubicación</Text>
              <Text style={actionSheetStyles.infoVal}>Arequipa, Perú</Text>
            </View>
            <Pressable
              onPress={() => setModal(null)}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>Cerrar</Text>
            </Pressable>
          </>
        )}

        {modal === 'privacy' && (
          <>
            <Text style={actionSheetStyles.title}>Privacidad y Seguridad</Text>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Identidad</Text>
              <Text style={actionSheetStyles.infoVal}>Verificada ✓</Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Dirección exacta</Text>
              <Text style={actionSheetStyles.infoVal}>Solo visible en chat</Text>
            </View>
            <Pressable
              onPress={() => {
                setModal(null);
                Alert.alert(
                  'Cambiar contraseña',
                  'Te enviamos un código de verificación a tu correo.'
                );
              }}
              style={actionSheetStyles.optionBtn}
            >
              <Text style={actionSheetStyles.optionText}>
                Actualizar contraseña
              </Text>
            </Pressable>
          </>
        )}
      </SpringBottomSheet>
    </View>
  );
};