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

type ProfileModal =
  | 'avatar'
  | 'edit'
  | 'personal'
  | 'privacy'
  | 'reviews'
  | null;

type Props = {
  initialName?: string;
  initialNickname?: string;
  email?: string;
  documentLabel?: string;
  onSaveProfile?: (data: {
    fullName: string;
    nickname: string;
    bio: string;
  }) => void;
  onLogout?: () => void;
  onTabChange?: (tab: MainTab) => void;
  onMenuPress?: () => void;
  onNotificationsPress?: () => void;
  onEditProfile?: () => void;
  onEditAvatar?: () => void;
  onEditBio?: () => void;
  onPersonalDataPress?: () => void;
  onPrivacyPress?: () => void;
};

const SPECIALTIES = [
  'Cuidado de los niños',
  'Limpieza del hogar',
  'Ayuda en la cocina',
];

export const ProfileScreen = ({
  initialName = 'Camila Vargas',
  initialNickname = '@camila_vargas',
  email,
  documentLabel,
  onSaveProfile,
  onLogout,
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
  const [fullName, setFullName] = useState(initialName);
  const [nickname, setNickname] = useState(initialNickname);
  const [bio, setBio] = useState(
    'Soy una mamá responsable y organizada. Me gusta colaborar y compartir experiencias con otras mamitas.'
  );
  const [activeSpecialties, setActiveSpecialties] = useState<string[]>([
    'Cuidado de los niños',
    'Ayuda en la cocina',
  ]);

  const toggleSpecialty = (item: string) => {
    setActiveSpecialties((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSave = () => {
    setModal(null);
    onSaveProfile?.({
      fullName: fullName.trim() || initialName,
      nickname: nickname.trim() || initialNickname,
      bio: bio.trim(),
    });
  };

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
            source={require('../src/assets/Madre.png')}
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

        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>
            Solicitante y Colaboradora
          </Text>
        </View>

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

        <Pressable
          onPress={() => setModal('reviews')}
          style={styles.statHitLeft}
          accessibilityRole="button"
          accessibilityLabel="Ver calificación y reseñas"
        >
          <Text style={styles.statVal}>4.8 ★</Text>
          <Text style={styles.statLbl}>Calificación</Text>
        </Pressable>

        <Pressable
          onPress={() => setModal('reviews')}
          style={styles.statHitRight}
          accessibilityRole="button"
          accessibilityLabel="Ver historial de servicios"
        >
          <Text style={styles.statVal}>13</Text>
          <Text style={styles.statLbl}>Servicios</Text>
        </Pressable>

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
            <Text style={actionSheetStyles.label}>
              Servicios en los que colaboro
            </Text>
            <View style={styles.chipsWrap}>
              {SPECIALTIES.map((item) => {
                const selected = activeSpecialties.includes(item);
                return (
                  <Pressable
                    key={item}
                    onPress={() => toggleSpecialty(item)}
                    style={[styles.chip, selected && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextActive,
                      ]}
                    >
                      {selected ? `✓ ${item}` : item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable
              onPress={handleSave}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>
                Guardar Cambios
              </Text>
            </Pressable>
          </>
        )}

        {modal === 'reviews' && (
          <>
            <Text style={actionSheetStyles.title}>
              Reseñas Recibidas (4.8 ★)
            </Text>
            <View style={styles.reviewCard}>
              <Text style={styles.reviewAuthor}>Maria Quispe • 5.0 ★</Text>
              <Text style={styles.reviewBody}>
                “Muy puntual y cariñosa con mis hijos. Totalmente recomendada.”
              </Text>
            </View>
            <View style={styles.reviewCard}>
              <Text style={styles.reviewAuthor}>Elena Torres • 4.7 ★</Text>
              <Text style={styles.reviewBody}>
                “Excelente comunicación y muy responsable con los horarios.”
              </Text>
            </View>
            <Pressable
              onPress={() => setModal(null)}
              style={actionSheetStyles.primaryBtn}
            >
              <Text style={actionSheetStyles.primaryBtnText}>Cerrar</Text>
            </Pressable>
          </>
        )}

        {modal === 'personal' && (
          <>
            <Text style={actionSheetStyles.title}>Datos Personales</Text>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Documento</Text>
              <Text style={actionSheetStyles.infoVal}>
                {documentLabel ?? 'DNI • 7234****'}
              </Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Correo</Text>
              <Text style={actionSheetStyles.infoVal}>
                {email ?? 'camila@conectama.pe'}
              </Text>
            </View>
            <View style={actionSheetStyles.infoRow}>
              <Text style={actionSheetStyles.infoKey}>Zona</Text>
              <Text style={actionSheetStyles.infoVal}>
                Cerro Colorado, Arequipa
              </Text>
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
            {onLogout && (
              <Pressable
                onPress={() => {
                  setModal(null);
                  onLogout();
                }}
                style={styles.logoutBtn}
              >
                <Text style={actionSheetStyles.primaryBtnText}>
                  Cerrar Sesión
                </Text>
              </Pressable>
            )}
          </>
        )}
      </SpringBottomSheet>
    </View>
  );
};