import React, { useState } from 'react';
import type { MainTab } from './components/BottomNavigation';
import { ActivityScreen } from './screens/ActivityScreen';
import { ChatsPlaceholderScreen } from './screens/ChatsPlaceholderScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ProfileScreen } from './screens/ProfileScreen';

/**
 * Vista previa de las pantallas principales con la barra de 5 pestañas.
 * No reemplaza la navegación actual de la app.
 */
export const MainTabsPreview = () => {
  const [tab, setTab] = useState<MainTab>('home');

  if (tab === 'discover') {
    return <DiscoverScreen onTabChange={setTab} />;
  }

  if (tab === 'activity') {
    return <ActivityScreen onTabChange={setTab} />;
  }

  if (tab === 'chats') {
    return <ChatsPlaceholderScreen onTabChange={setTab} />;
  }

  if (tab === 'profile') {
    return <ProfileScreen onTabChange={setTab} />;
  }

  return (
    <HomeScreen
      onTabChange={setTab}
      onMamiMatchPress={() => setTab('discover')}
    />
  );
};

export default MainTabsPreview;
