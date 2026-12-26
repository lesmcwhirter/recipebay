import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Image, ScrollView, Alert, ActivityIndicator, SafeAreaView, Linking, Share, KeyboardAvoidingView, Platform, useWindowDimensions, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import { activateKeepAwakeAsync, deactivateKeepAwake, useKeepAwake } from 'expo-keep-awake';
import { Alert, Image, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';


const supabase =
createClient('https://xuerypjtawxvyanlpfra.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh1ZXJ5cGp0YXd4dnlhbmxwZnJhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzE0NDIsImV4cCI6MjExMTQ0NzQ0Mn0.Ko0bh_pcNhZdimiM96CxxsupJuLnGwnlGRzZn4dn4dY', {

  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false , flowType: 'implicit' }
});
function KeepAwakeActive() {
  useKeepAwake();
  return null;
}

export default function App() {

  const { width } = useWindowDimensions(); 
const gridCols = width >= 700 ? 3 : 2;
const [session, setSession] = useState(null);
const [showAuth, setShowAuth] = useState(false);
const [pasteText, setPasteText] = useState('');
async function saveLocalRecipes(list) {
  const sorted = [...list].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  setRecipes(sorted);
  await AsyncStorage.setItem('local_recipes', JSON.stringify(sorted));
}

  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  async function handleAuth() {
    if (!email.trim() || !password) {
      Alert.alert('Missing Info', 'Enter both an email and password.');
      return;
    }
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) Alert.alert('Error', error.message);
    else if (isSignUp && !data?.session) { Alert.alert('Check your email', 'Confirm your account, then log in.'); setIsSignUp(false); }
    else setShowAuth(false);
  }

  const [screen, setScreen] = useState('home');
  const [recipes, setRecipes] = useState([]);
const [editingId, setEditingId] = useState(null);
const [search, setSearch] = useState('');
const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState('custom');
  const [title, setTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
const [notes, setNotes] = useState('');
const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snacks', 'Drinks']; const [category, setCategory] = useState('Dinner'); const [selectedFilter, setSelectedFilter] = useState('All'); const [shopList, setShopList] = useState([]); const [shopInput, setShopInput] = useState('');
const [cookMode, setCookMode] = useState(false);
const [checkedLines, setCheckedLines] = useState({});

function toggleLineCheck(key) {
  setCheckedLines(prev => ({ ...prev, [key]: !prev[key] }));
}

const [timerSec, setTimerSec] = useState(0);
const [timerRunning, setTimerRunning] = useState(false);
  
function playTimerAlarm() {
    Vibration.vibrate([500, 500, 500], true);
    Speech.speak(' ', { volume: 0.01 });
    setTimeout(() => {
      Speech.speak('Timer done! Check your food.', { rate: 0.95 });
    }, 300);

    Alert.alert('⏰ Timer Done!', 'Your kitchen timer has finished.', [
      {
        text: 'Stop Alarm',
        onPress: () => {
          Vibration.cancel();
          Speech.stop();
        },
      },
    ]);
  }

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSec(prev => {
        if (prev <= 1) {
          clearInterval(id);
          setTimerRunning(false);
          playTimerAlarm();
          return 0;
        }

        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const [customMins, setCustomMins] = useState('');

function setCustomTimer() {
  const m = parseInt(customMins, 10);
  if (!m || m <= 0) return;
  setTimerRunning(false);
  setTimerSec(m * 60);
  setCustomMins('');
}

const [scale, setScale] = useState(1);
const [cookTime, setCookTime] = useState('');
const [rating, setRating] = useState(0);

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const [mealPlan, setMealPlan] = useState({});
  const [pickingDay, setPickingDay] = useState(null);
  const [detailBackScreen, setDetailBackScreen] = useState('home');

  useEffect(() => {
    AsyncStorage.getItem('meal_plan').then(v => {
      if (v) setMealPlan(JSON.parse(v));
    });
  }, []);

  function saveMealPlan(next) {
    setMealPlan(next);
    AsyncStorage.setItem('meal_plan', JSON.stringify(next));
  }
    
    function condenseAndAddIngredients(rawText, alertTitle, alertMsg) {
    const unitMap = {
      cups: 'cup', cup: 'cup', c: 'cup',
      tablespoons: 'tbsp', tablespoon: 'tbsp', tbsp: 'tbsp', tbs: 'tbsp',
      teaspoons: 'tsp', teaspoon: 'tsp', tsp: 'tsp',
      ounces: 'oz', ounce: 'oz', oz: 'oz',
      pounds: 'lb', pound: 'lb', lbs: 'lb', lb: 'lb',
      grams: 'g', gram: 'g', g: 'g',
      kilograms: 'kg', kilogram: 'kg', kg: 'kg',
      cloves: 'clove', clove: 'clove',
      cans: 'can', can: 'can',
      packages: 'pkg', package: 'pkg', pkgs: 'pkg', pkg: 'pkg',
      slices: 'slice', slice: 'slice',
      pinches: 'pinch', pinch: 'pinch',
      bunches: 'bunch', bunch: 'bunch',
    };
    const parseFraction = (rawQty) => {
      const s = rawQty.trim();
      if (s.includes(' ')) {
        const [w, f] = s.split(/\s+/);
        const [n, d] = f.split('/');
        return parseFloat(w) + (parseFloat(n) / parseFloat(d));
      }
      if (s.includes('/')) {
        const [n, d] = s.split('/');
        return parseFloat(n) / parseFloat(d);
      }
      return parseFloat(s);
    };
    const normalizeName = (s) => {
      let clean = s.toLowerCase().replace(/\(.*?\)/g, '').split(',')[0].replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
      if (clean.endsWith('ies') && clean.length > 4) clean = clean.slice(0, -3) + 'y';
      else if (clean.endsWith('oes') && clean.length > 4) clean = clean.slice(0, -2);
      else if (clean.endsWith('es') && /(sh|ch|x|z|s)es$/.test(clean)) clean = clean.slice(0, -2);
      else if (clean.endsWith('s') && !clean.endsWith('ss') && clean.length > 3) clean = clean.slice(0, -1);
      return clean;
    };
    const parseLine = (raw) => {
      let cleaned = raw.replace(/^[\-\*\u2022\s]+/, '').trim();
 if (!cleaned) return null;

      let mult = 1;
      const multMatch = cleaned.match(/\s*\(x(\d+)\)\s*$/i);
      if (multMatch) {
        mult = parseInt(multMatch[1], 10) || 1;
        cleaned = cleaned.replace(/\s*\(x\d+\)\s*$/i, '').trim();
      }

      const trailMatch = cleaned.match(/^(.+?)\s*\((\d+(?:\s+\d+\/\d+|\/\d+|\.\d+)?)\s*([a-zA-Z]+\.?)?\)\s*$/);
      if (trailMatch) {
        const itemName = trailMatch[1].trim();
        const qty = parseFraction(trailMatch[2]) * mult;
        const rawUnit = (trailMatch[3] || '').toLowerCase().replace(/\.$/, '');
        const unit = unitMap[rawUnit] || '';
        return { qty, unit, itemName, count: 1, key: `${normalizeName(itemName)}|${unit}`, raw: itemName };
      }

      const m = cleaned.match(/^(\d+(?:\s+\d+\/\d+|\/\d+|\.\d+)?)\s*([a-zA-Z]+\.?)?\s+(.+)$/);
      if (m) {
        const qty = parseFraction(m[1]) * mult;
       const rawUnit = (m[2] || '').toLowerCase().replace(/\.$/, '');
  const unit = unitMap[rawUnit] || '';
        const itemName = unit ? m[3].trim() : `${m[2] ? m[2] + ' ' : ''}${m[3]}`.trim();
        return { qty, unit, itemName, count: 1, key: `${normalizeName(itemName)}|${unit}`, raw: cleaned };
      }

      return { qty: null, unit: '', itemName: cleaned, count: mult, key: `${normalizeName(cleaned)}|`, raw: cleaned };
    };
    const formatQty = (q) => (Number.isInteger(q) ? String(q) : String(Math.round(q * 100) / 100));

    const map = {};
    const order = [];
    const existingLines = shopList.map(i => i.text);
    const incomingLines = rawText.split('\n').map(l => l.trim()).filter(Boolean);

    [...existingLines, ...incomingLines].forEach((line, idx) => {
      const parsed = parseLine(line);
      if (!parsed) return;
      const wasDone = idx < shopList.length ? shopList[idx].done : false;
      if (!map[parsed.key]) {
        map[parsed.key] = { ...parsed, done: wasDone };
        order.push(parsed.key);
      } else {
        if (!wasDone) map[parsed.key].done = false;
        if (map[parsed.key].qty !== null && parsed.qty !== null) {
          map[parsed.key].qty += parsed.qty;
        } else {
          map[parsed.key].count += parsed.count;
        }
      }
    });

    const merged = order.map((k, idx) => {
      const it = map[k];
      let text = it.itemName;
      if (it.qty !== null) {
        text = `${formatQty(it.qty)}${it.unit ? ' ' + it.unit : ''} ${it.itemName}`;
      } else if (it.count > 1) {
        text = `${it.itemName} (x${it.count})`;
      }
      return { id: String(Date.now() + idx), text, done: it.done };
    });

    saveShop(merged);
    if (alertTitle) Alert.alert(alertTitle, alertMsg);
  }

  function addWeekToShopList() {
    const ids = Object.values(mealPlan).filter(Boolean);
    if (ids.length === 0) {
      Alert.alert('Meal Plan Empty', 'Assign recipes to your Weekly Meal Plan first.');
      return;
    }
    const allIngs = ids.map(id => recipes.find(r => r.id === id)?.ingredients).filter(Boolean).join('\n');
    if (!allIngs.trim()) {
      Alert.alert('No Ingredients', 'None of the planned recipes have ingredients listed.');
      return;
    }
    condenseAndAddIngredients(allIngs, 'Added!', 'Weekly meal plan ingredients condensed into your Shopping List.');
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      Alert.alert('Enter Email First', 'Type your account email address above, then tap Forgot Password.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) throw error;
      Alert.alert('Reset Link Sent', `Check ${email.trim()} for a password reset link.`);
    } catch (e) {
      Alert.alert('Reset Error', e.message);
    } finally {
      setLoading(false);
    }
  }
  function deleteAccount() {
    Alert.alert(
      'Delete Account?',
      'This will permanently delete all of your saved recipes and sign you out of RecipeBay. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
          try {
         await supabase.from('recipes').delete().eq('user_id', session.user.id);
         await supabase.rpc('delete_user');
         await AsyncStorage.removeItem('meal_plan');
         await AsyncStorage.removeItem('shopping_list');
         await supabase.auth.signOut();
         Alert.alert('Account Deleted', 'Your RecipeBay account and data have been permanently deleted.');
   } catch (e) { 
            Alert.alert('Error', e.message);
            }
          },
        },
      ]
    );
  }

function scaleIngredients(text, factor) {
  if (!text || factor === 1) return text;
  return text.replace(/(\d+\s+\d+\/\d+|\d+\/\d+|\d+(\.\d+)?)/g, match => {
    let val = 0;
    if (match.includes(' ')) {
      const [whole, frac] = match.split(/\s+/);
      const [num, den] = frac.split('/').map(Number);
      val = Number(whole) + (den ? num / den : 0);
    } else if (match.includes('/')) {
      const [num, den] = match.split('/').map(Number);
      val = den ? num / den : 0;
    } else {
      val = parseFloat(match);
    }
    const scaled = Math.round(val * factor * 100) / 100;
    return String(scaled);
  });
}

  const [imageUri, setImageUri] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => { setSession(session); setLoading(false); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

useEffect(() => {
  AsyncStorage.getItem('my_shop_list').then(v => { if (v) setShopList(JSON.parse(v)); });
}, []);

function saveShop(next) {
  setShopList(next);
  AsyncStorage.setItem('my_shop_list', JSON.stringify(next));
}

function addShopItem(text) {
  const clean = (text || shopInput).trim();
  if (!clean) return;
  const lines = clean.split('\n').map(l => l.trim()).filter(Boolean);
  const added = lines.map((t, idx) => ({ id: `${Date.now()}-${idx}`, text: t, done: false }));
  saveShop([...added, ...shopList]);
  if (!text) setShopInput('');
}

function toggleShopItem(id) {
  saveShop(shopList.map(i => i.id === id ? { ...i, done: !i.done } : i));
}

function moveShopItem(index, dir) {
  const target = index + dir;
  if (target < 0 || target >= shopList.length) return;
  const copy = [...shopList];
  const [moved] = copy.splice(index, 1);
  copy.splice(target, 0, moved);
  saveShop(copy);
}

async function shareShopList() {
  if (!shopList.length) {
    Alert.alert('Empty List', 'Add some items to your shopping list before sharing.');
    return;
  }
  const lines = shopList.map(i => `${i.done ? '☑' : '☐'} ${i.text}`).join('\n');
  try {
    await Share.share({
      title: 'My Shopping List',
      message: `Shopping List:\n\n${lines}`,
    });
  } catch (e) {}
}


  useEffect(() => {
    async function loadAndSync() {
      if (session) {
        await migrateGuestRecipes(session.user.id);
      }
      await fetchRecipes();
    }
    loadAndSync();
  }, [session]);

  async function migrateGuestRecipes(userId) {
    try {
      const raw = await AsyncStorage.getItem('local_recipes');
      if (!raw) return;
      const guestList = JSON.parse(raw);
      if (!Array.isArray(guestList) || guestList.length === 0) return;

      for (const r of guestList) {
        let finalImageUrl = r.image_url || null;
        if (finalImageUrl && (finalImageUrl.startsWith('data:') || finalImageUrl.startsWith('file:'))) {
          try {
            const blob = await (await fetch(finalImageUrl)).blob();
            const buf = await new Response(blob).arrayBuffer();
            const path = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`;
            const { error: upErr } = await supabase.storage
              .from('recipe-photos')
              .upload(path, buf, { contentType: 'image/jpeg' });
            if (!upErr) {
              finalImageUrl = supabase.storage.from('recipe-photos').getPublicUrl(path).data.publicUrl;
            }
          } catch {}
        }

        const { id, created_at, ...recipeFields } = r;
        await supabase.from('recipes').insert([{
          ...recipeFields,
          user_id: userId,
          image_url: finalImageUrl,
        }]);
      }

      await AsyncStorage.removeItem('local_recipes');
      Alert.alert(
        'Recipes Synced!',
        `${guestList.length} guest recipe${guestList.length === 1 ? '' : 's'} transferred to your cloud account.`
      );
    } catch {}
  }

  async function fetchRecipes() {
    if (!session) {
      const local = await AsyncStorage.getItem('local_recipes');
      setRecipes(local ? JSON.parse(local) : []);
      return;
    }
    const { data, error } = await supabase.from('recipes').select('*').order('title', { ascending: true });
    if (!error && data) setRecipes(data);
  }

    async function pickImage() {
    Alert.alert('Recipe Photo', 'Choose how you want to add a photo:', [
      {
        text: 'Take Photo',
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) {
            Alert.alert('Camera Permission Needed', 'Allow camera access in Settings to take recipe photos.');
            return;
          }
                  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.45, base64: true });
          if (!res.canceled && res.assets?.length > 0) {
            const a = res.assets[0];
            setImageUri(!session && a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri);
          }
        },
      },
      {
        text: 'Choose from Library',
        onPress: async () => {
                    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.45, base64: true });
          if (!res.canceled && res.assets?.length > 0) {
            const a = res.assets[0];
            setImageUri(!session && a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri);
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

function startEdit(recipe) { setEditingId(recipe.id); setMode(recipe.source_url ? 'url' : 'custom'); setTitle(recipe.title || ''); setSourceUrl(recipe.source_url || ''); setIngredients(recipe.ingredients || ''); setInstructions(recipe.instructions || ''); setNotes(recipe.notes || '');
setCategory(recipe.category || 'Dinner');
setImageUri(recipe.image_url || null);     setCookTime(recipe.cook_time || '');
setRating(recipe.rating || 0);
setScreen('add'); }
   function resetForm() {
    setEditingId(null);
    setMode('custom');
    setTitle('');
    setSourceUrl('');
    setIngredients('');
    setInstructions('');
    setNotes('');
    setCategory('Dinner');
    setImageUri(null);
    setCookTime('');
    setRating(0);
  }

  async function saveRecipe() {
    if (!title.trim()) return Alert.alert('Error', 'Give your recipe a title.');
    setSaving(true);
    try {

      if (!session) {
        const localItem = {
          id: editingId || String(Date.now()),
          title: title.trim(),
          source_url: sourceUrl.trim(),
          ingredients: ingredients.trim(),
          instructions: instructions.trim(),
          notes: notes.trim(),
          category,
          image_url: imageUri || null,
          cook_time: cookTime.trim(),
          rating,
          is_favorite: editingId ? (recipes.find(r => r.id === editingId)?.is_favorite || false) : false,
        };
        const updatedList = editingId
          ? recipes.map(r => (r.id === editingId ? localItem : r))
          : [localItem, ...recipes];
        await saveLocalRecipes(updatedList);
        if (editingId && selected?.id === editingId) setSelected(localItem);
             setEditingId(null); setTitle(''); setSourceUrl(''); setIngredients(''); setInstructions(''); setNotes(''); setCategory('Dinner'); setCookTime(''); setRating(0); setImageUri(null);
     setSaving(false);
        setScreen('home');
        return;
      }

      let imageUrl = imageUri?.startsWith('http') ? imageUri : null;         if (imageUri && !imageUri.startsWith('http')) {
        const blob = await (await fetch(imageUri)).blob();
        const buf = await new Response(blob).arrayBuffer();
        const path = `${session.user.id}/${Date.now()}.jpg`;
        const { error: upErr } = await supabase.storage.from('recipe-photos').upload(path, buf, { contentType: 'image/jpeg' });
        if (upErr) throw upErr;
        imageUrl = supabase.storage.from('recipe-photos').getPublicUrl(path).data.publicUrl;
      }
const payload = {
  title: title.trim(),
  source_url: mode === 'web' || mode === 'url' ? sourceUrl.trim() : null,
  ingredients: ingredients.trim(),
  instructions: instructions.trim(),
notes: notes.trim(),
category,
cook_time: cookTime.trim() || null,
rating: rating || 0,
  image_url: imageUrl,
};
const { error } = editingId
  ? await supabase.from('recipes').update(payload).eq('id', editingId)
  : await supabase.from('recipes').insert([{ user_id: session.user.id, ...payload }]);

      if (error) throw error;
      setEditingId(null); setTitle(''); setSourceUrl(''); setIngredients(''); setInstructions(''); setNotes(''); setCategory('Dinner'); setImageUri(null);
      await fetchRecipes();
      setScreen('home');
    } catch (e) { Alert.alert('Save Failed', e.message); }
    setSaving(false);
  }

  function deleteRecipe(id) {
  Alert.alert(
    'Delete Recipe?',
    'Are you sure you want to delete this recipe? This cannot be undone.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {

            if (!session) {
              await saveLocalRecipes(recipes.filter(r => r.id !== id));
              setScreen('home');
              return;
            }

          await supabase.from('recipes').delete().eq('id', id);
          await fetchRecipes();
          setScreen('home');
        },
      },
    ]
  );
}

  async function toggleFavorite(recipe) {
    const nextVal = !recipe.is_favorite;
    setRecipes(prev => prev.map(r => r.id === recipe.id ? { ...r, is_favorite: nextVal } : r));
    if (selected?.id === recipe.id) setSelected({ ...selected, is_favorite: nextVal });

if (!session) {
  await AsyncStorage.setItem(
    'local_recipes',
    JSON.stringify(recipes.map(r => (r.id === recipe.id ? { ...r, is_favorite: nextVal } : r)))
  );
  return;
}

    await supabase.from('recipes').update({ is_favorite: nextVal }).eq('id', recipe.id);
  }

  async function shareRecipe(recipe) {
    const parts = [
      `${recipe.title}${recipe.category ? ` (${recipe.category})` : ''}`,
      recipe.ingredients ? `\nIngredients:\n${recipe.ingredients}` : '',
      recipe.instructions ? `\nInstructions:\n${recipe.instructions}` : '',
      recipe.notes ? `\nNotes:\n${recipe.notes}` : '',
      recipe.source_url ? `\nLink: ${recipe.source_url}` : '',
    ].filter(Boolean).join('\n');
    try {
      await Share.share({ title: recipe.title, message: parts });
    } catch (e) {}
  }

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="##2563EB" /></View>;

  if (!session && showAuth) return (
   <SafeAreaView style={s.container}>
  <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={s.box}>

<TouchableOpacity onPress={() => setShowAuth(false)} style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
  <Text style={s.back}>← Back to Recipes</Text>
</TouchableOpacity>
      <Text style={s.brand}>RecipeBay</Text>
<Text style={{ textAlign: 'center', color: '#8D99AE', fontSize: 14, marginTop: -12, marginBottom: 20 }}> Your kitchen harbor for recipes, timers & meal plans 
</Text>
 <TextInput style={s.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <TextInput style={s.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
          <TouchableOpacity style={s.btn} onPress={handleAuth}><Text style={s.btnTxt}>{isSignUp ? 'Create Account' : 'Sign In'}</Text></TouchableOpacity>
          {!isSignUp ? (
            <TouchableOpacity onPress={handleForgotPassword}><Text style={[s.link, { marginTop: 10 }]}>Forgot Password?</Text></TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}><Text style={s.link}>{isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Create Account"}</Text></TouchableOpacity>
       </View>
    </ScrollView>
  </KeyboardAvoidingView>
</SafeAreaView>
 );

  if (screen === 'shop') return (
    <SafeAreaView style={s.container}>
         <View style={[s.top, { flexWrap: 'wrap', gap: 8 }]}>
        <TouchableOpacity onPress={() => setScreen('home')}>
          <Text style={s.back}>Back</Text>
        </TouchableOpacity>
        <Text style={[s.h1, { flex: 1, textAlign: 'center', fontSize: 22 }]} numberOfLines={1} adjustsFontSizeToFit>Shopping List</Text>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', width: '100%' }}>
          <TouchableOpacity onPress={shareShopList}>
            <Text style={s.back}>Share</Text>
          </TouchableOpacity>
          {shopList.length > 0 ? (
            <>
              <TouchableOpacity
                onPress={() => {
                  const allDone = shopList.every(i => i.done);
                  saveShop(shopList.map(i => ({ ...i, done: !allDone })));
                }}
              >
                <Text style={s.back}>{shopList.every(i => i.done) ? 'Unselect All' : 'Select All'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    'Delete All Items?',
                    'Are you sure you want to remove every item from your shopping list?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete All', style: 'destructive', onPress: () => saveShop([]) }
                    ]
                  )
                }
              >
                <Text style={s.del}>Delete All</Text>
              </TouchableOpacity>
            </>
          ) : null}
        </View>
      </View>

      <FlatList
        data={shopList}
        keyExtractor={i => i.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: 16, paddingBottom: 340 }}
        ListHeaderComponent={
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
            <TextInput
              style={[s.input, { flex: 1, marginBottom: 0 }]}
              placeholder="Add grocery item..."
              value={shopInput}
              onChangeText={setShopInput}
              returnKeyType="done"
              onSubmitEditing={() => addShopItem()}
            />
            <TouchableOpacity style={[s.btn, { marginTop: 0, paddingHorizontal: 18 }]} onPress={() => addShopItem()}>
              <Text style={s.btnTxt}>Add</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#8D99AE', marginTop: 40 }}>Your shopping list is empty.</Text>}

        renderItem={({ item, index }) => (
          <View
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#EEE' }}
          >
            <TouchableOpacity
              onPress={() => toggleShopItem(item.id)}
              style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
            >
              <Text style={{ fontSize: 18, marginRight: 12, color: item.done ? '##2563EB' : '#8D99AE' }}>
                {item.done ? '☑' : '☐'}
              </Text>
              <Text style={{ fontSize: 16, flex: 1, color: item.done ? '#8D99AE' : '#2B2D42', textDecorationLine: item.done ? 'line-through' : 'none' }}>
                {item.text}
              </Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 6, marginLeft: 8, alignItems: 'center' }}>
              <TouchableOpacity
                onPress={() => {
                  Alert.prompt(
                    'Edit Item',
                    'Update grocery item name:',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Save',
                        onPress: text => {
                          const trimmed = (text || '').trim();
                          if (trimmed) {
                            saveShop(shopList.map(i => (i.id === item.id ? { ...i, text: trimmed } : i)));
                          }
                        },
                      },
                    ],
                    'plain-text',
                    item.text
                  );
                }}
                style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: '#EFF6FF' }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#2563EB' }}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => saveShop(shopList.filter(i => i.id !== item.id))}
                style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: '#FEF2F2' }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#D9534F' }}>✕</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => moveShopItem(index, -1)}
                disabled={index === 0}
                style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: '#F1F5F9', opacity: index === 0 ? 0.35 : 1 }}
              >
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#2B2D42' }}>↑</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => moveShopItem(index, 1)}
                disabled={index === shopList.length - 1}
                style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: '#F1F5F9', opacity: index === shopList.length - 1 ? 0.35 : 1 }}
              >
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#2B2D42' }}>↓</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    />

    </SafeAreaView>
  );

  async function runOcrOnAsset(asset) {
    if (!asset?.base64) return;
    try {
      if (!imageUri) setImageUri(asset.uri);
      setLoading(true);
      const form = new FormData();
      form.append('apikey', 'helloworld');
      form.append('base64Image', 'data:image/jpeg;base64,' + asset.base64);
      form.append('isOverlayRequired', 'false');
      form.append('OCREngine', '2');
      form.append('language', 'eng');
      const ocrRes = await fetch('https://' + 'api.ocr.space/parse/image', {
        method: 'POST',
        body: form,
      });
      const data = await ocrRes.json();
      setLoading(false);
      const parsed = data?.ParsedResults?.[0]?.ParsedText?.trim();
      if (!parsed) {
        Alert.alert('No Text Found', 'Could not read recipe text from that image. Try a clearer photo.');
        return;
      }
      setPasteText(parsed);
      smartParseRecipe(parsed);
    } catch (e) {
      setLoading(false);
      Alert.alert('Scan Error', 'Could not scan photo right now. Check your connection and try again.');
    }
  }

  function scanRecipePhoto() {
    Alert.alert('Scan Recipe', 'Take a photo of a recipe or choose a screenshot:', [
      {
        text: 'Take Photo',
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) {
            Alert.alert('Camera Permission Needed', 'Allow camera access in Settings to scan a recipe.');
            return;
          }
          const res = await ImagePicker.launchCameraAsync({ quality: 0.7, base64: true });
          if (!res.canceled && res.assets?.length > 0) await runOcrOnAsset(res.assets[0]);
        },
      },
      {
        text: 'Choose from Library',
        onPress: async () => {
          const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!perm.granted) {
            Alert.alert('Permission Needed', 'Please allow photo library access to scan a recipe photo.');
            return;
          }
          const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, base64: true });
          if (!res.canceled && res.assets?.length > 0) await runOcrOnAsset(res.assets[0]);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

    function smartParseRecipe(overrideText) {
    const raw = (typeof overrideText === 'string' ? overrideText : pasteText).trim();
    if (!raw) {
      Alert.alert('Nothing to Parse', 'Paste a recipe caption from Instagram, TikTok, Facebook, or notes first.');
      return;
    }
    const cleanOcrLine = (line) => {
      let s = line
        .replace(/[^\x20-\x7E\u00BC-\u00BE\u2150-\u215E]/g, '')
        .replace(/^[#•\-\*\s]+/, '')
        .trim();
      s = s.replace(/^[Il\|\/\\]\s*(?=(cup|cups|tbsp|tablespoon|tablespoons|tsp|teaspoon|teaspoons|oz|ounce|ounces|lb|lbs|pound|pounds|g|kg|clove|cloves|can|cans|pkg|package|pinch)\b)/i, '1 ');
      s = s.replace(/^(\d+)\s+(\d+)\s*(?=(cup|cups|tbsp|tablespoon|tablespoons|tsp|teaspoon|teaspoons|oz|ounce|ounces|lb|lbs|pound|pounds)\b)/i, '$1/$2 ');
      s = s.replace(/\bnut\s+meg\b/gi, 'nutmeg');
      return s.trim();
    };

    const lines = raw.split('\n').map(cleanOcrLine).filter(Boolean);
    const unitAnywhereRegex = /(?:^|\b|\d)(cup|cups|tbsp|tablespoon|tablespoons|tsp|teaspoon|teaspoons|oz|ounce|ounces|lb|lbs|pound|pounds|gram|grams|kg|clove|cloves|can|cans|pkg|package|slice|slices|pinch|dash|bunch|bunches)\b/i;
    const headerRegex = /^(ingredients|what you need|you'll need|instructions|directions|method|steps|preparation)\b/i;
    const actionVerbRegex = /\b(preheat|bake|cook|mix|stir|boil|simmer|fry|roast|grill|heat|brown|drain|layer|spread|pour|cover|whisk|combine|add|place|top|serve|season|fold|beat|melt|saute|chop|slice|dice|bake at|degrees)\b/i;

    let startIdx = 0;
    if (!title.trim() && lines.length > 0) {
      const first = lines[0];
      const firstIsHeader = headerRegex.test(first);
      const firstIsIngredient = unitAnywhereRegex.test(first) || /^(\d+|½|⅓|¼|¾|\d+\/\d+)\s*[a-zA-Z]/.test(first);
      if (!firstIsHeader && !firstIsIngredient) {
        setTitle(first.slice(0, 80));
        startIdx = 1;
      }
    }

    const bodyLines = lines.slice(startIdx);
    const ingIdx = bodyLines.findIndex(l => /^(ingredients|what you need|you'll need)\b/i.test(l));
    const stepIdx = bodyLines.findIndex(l => /^(instructions|directions|method|steps|preparation)\b/i.test(l));

    if (ingIdx !== -1 && stepIdx !== -1 && stepIdx > ingIdx) {
      setIngredients(bodyLines.slice(ingIdx + 1, stepIdx).join('\n'));
      setInstructions(bodyLines.slice(stepIdx + 1).join('\n'));
    } else {
      const ingLines = [];
      const stepLines = [];
      let inStepsSection = false;
      bodyLines.forEach(clean => {
        if (/^(instructions|directions|method|steps|preparation)\b/i.test(clean)) {
          inStepsSection = true;
          return;
        }
        if (/^(ingredients|what you need|you'll need)\b/i.test(clean)) {
          inStepsSection = false;
          return;
        }
        if (clean.startsWith('#')) return;

        const hasQtyOrUnit = unitAnywhereRegex.test(clean) || /^(\d+|½|⅓|¼|¾|\d+\/\d+)\s*[a-zA-Z]/.test(clean);
        const isShortPrepItem = clean.length <= 42 && !/[.!?]$/.test(clean) && !actionVerbRegex.test(clean);

        if (!inStepsSection && (hasQtyOrUnit || isShortPrepItem)) {
          ingLines.push(clean);
        } else {
          inStepsSection = true;
          stepLines.push(clean);
        }
      });
      if (ingLines.length) setIngredients(ingLines.join('\n'));
      if (stepLines.length) setInstructions(stepLines.join('\n'));
    }

    setPasteText('');
    setMode('custom');
    Alert.alert('Auto-Filled!', 'Review your Title, Ingredients, and Instructions below, then tap Save Recipe.');
  }

  if (screen === 'add') return (
    <SafeAreaView style={s.container}>
<KeyboardAvoidingView
  style={{ flex: 1 }}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={20}
>
  <ScrollView
    contentContainerStyle={[s.scroll, { paddingBottom: 140 }]}
    keyboardShouldPersistTaps="handled"
  >

<TouchableOpacity onPress={() => { setEditingId(null); setTitle(''); setSourceUrl(''); setIngredients(''); setInstructions(''); setNotes(''); setCategory('Dinner'); setCookTime(''); setRating(0); setImageUri(null); setPasteText(''); setScreen('home'); }}><Text style={s.back}>Cancel</Text></TouchableOpacity>
 <Text style={s.h1}>New Recipe</Text>
      <View style={s.row}>
        <TouchableOpacity style={[s.tab, mode === 'custom' && s.tabOn]} onPress={() => setMode('custom')}><Text>Write Own</Text></TouchableOpacity>
        <TouchableOpacity style={[s.tab, mode === 'web' && s.tabOn]} onPress={() => setMode('web')}><Text>Save from Web</Text></TouchableOpacity>

<TouchableOpacity style={[s.tab, mode === 'paste' && s.tabOn]} onPress={() => setMode('paste')}>
  <Text>📋 Smart Paste</Text>
</TouchableOpacity>

      </View>

{mode === 'paste' ? (
  <View style={{ backgroundColor: '#FFF8F3', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#F2C6B6', marginBottom: 14 }}>
    <Text style={{ fontWeight: '700', color: '##2563EB', marginBottom: 6 }}>
      Paste from Instagram, TikTok, Facebook, or Notes:
    </Text>
    <TextInput
      style={[s.input, { minHeight: 110, textAlignVertical: 'top', backgroundColor: '#FFF' }]}
      multiline
      placeholder="Long-press and paste the recipe caption or text here..."
      value={pasteText}
      onChangeText={setPasteText}
    />
    <TouchableOpacity style={[s.btn, { marginTop: 4 }]} onPress={smartParseRecipe}>
      <Text style={s.btnTxt}>✨ Auto-Fill Recipe Fields</Text>
    </TouchableOpacity>

            <TouchableOpacity
              style={[s.btn, { marginTop: 8, backgroundColor: '#1E293B' }]}
              onPress={scanRecipePhoto}
              disabled={loading}
            >
              <Text style={s.btnTxt}>{loading ? '⏳ Scanning Recipe Photo...' : '📷 Scan Recipe Screenshot / Photo'}</Text>
            </TouchableOpacity>

  </View>
) : null}

      <TextInput style={s.input} placeholder="Recipe Title *"  value={title} onChangeText={setTitle} /> <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              onPress={() => setCategory(cat)}
              style={[s.chip, category === cat && s.chipOn]}
            >
              <Text style={[s.chipTxt, category === cat && s.chipTxtOn]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      {mode === 'web' && <TextInput style={s.input} placeholder="Website URL (https://...)" autoCapitalize="none" value={sourceUrl} onChangeText={setSourceUrl} />}
      <TouchableOpacity style={s.photo} onPress={pickImage}>
        {imageUri ? <Image source={{ uri: imageUri }} style={s.full} /> : <Text>Tap to Add Photo</Text>}
      </TouchableOpacity>
        <TextInput
          style={[s.input, s.area]}
          placeholder="Ingredients..."
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
          value={ingredients}
          onChangeText={setIngredients}
        />
        <TextInput
          style={[s.input, s.area]}
          placeholder="Instructions..."
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
          value={instructions}
          onChangeText={setInstructions}
        />
        <TextInput
          style={[s.input, s.area]}
          placeholder="Recipe Notes..."
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
          value={notes}
          onChangeText={setNotes}
        />

        <TextInput
          style={s.input}
          placeholder="Prep / Cook Time (e.g. 30 mins)"
          value={cookTime}
          onChangeText={setCookTime}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#EEE', marginBottom: 12 }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: '#2B2D42' }}>Rating</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[1, 2, 3, 4, 5].map(star => (
              <TouchableOpacity key={star} onPress={() => setRating(rating === star ? 0 : star)}>
                <Text style={{ fontSize: 26, color: star <= rating ? '#F4A261' : '#D1D5DB' }}>★</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      <TouchableOpacity style={s.btn} onPress={saveRecipe} disabled={saving}><Text style={s.btnTxt}>{saving ? 'Saving...' : 'Save Recipe'}</Text></TouchableOpacity>
    </ScrollView></KeyboardAvoidingView></SafeAreaView>
  );

  if (screen === 'detail' && selected) return (
    <SafeAreaView style={s.container}>
      {cookMode && <KeepAwakeActive />}
      <View style={s.top}>

         <TouchableOpacity onPress={() => { setScreen(detailBackScreen); setDetailBackScreen('home'); }}>
   <Text style={s.back}>Back</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 18 }}>
        <TouchableOpacity onPress={() => toggleFavorite(selected)}>
          <Text style={{ fontSize: 20, color: selected.is_favorite ? '#F4A261' : '#8D99AE' }}>
            {selected.is_favorite ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => shareRecipe(selected)}>
          <Text style={s.back}>Share</Text>
        </TouchableOpacity>
          <TouchableOpacity onPress={() => startEdit(selected)}>
            <Text style={s.back}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteRecipe(selected.id)}>
            <Text style={s.del}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.detailTopRow}>
          {selected.image_url ? (
            <Image source={{ uri: selected.image_url }} style={s.detailImg} />
          ) : (
            <View style={[s.detailImg, s.noImg]}>
              <Text style={{ color: '#8D99AE' }}>No Photo</Text>
            </View>
          )}
          <View style={s.detailTitleBox}>
            <Text style={[s.detailTitle, width < 500 && { fontSize: 22, lineHeight: 28 }]}>{selected.title}</Text>
   {selected.category ? (
              <View style={[s.chip, s.chipOn, { alignSelf: 'flex-start', marginTop: 8 }]}>
                <Text style={s.chipTxtOn}>{selected.category}</Text>
              </View>
            ) : null}

            {(selected.cook_time || selected.rating > 0) ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 8 }}>
                {selected.cook_time ? (
                  <Text style={{ fontSize: 14, fontWeight: '600', color: '#2B2D42', backgroundColor: '#F4F4F6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
                    ⏱ {selected.cook_time}
                  </Text>
                ) : null}
                {selected.rating > 0 ? (
                  <Text style={{ fontSize: 16, color: '#F4A261', letterSpacing: 1 }}>
                    {'★'.repeat(selected.rating)}{'☆'.repeat(5 - selected.rating)}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {selected.source_url ? (
           <TouchableOpacity 
onPress={() => { 
const url = selected.source_url.startsWith('http') 
? selected.source_url 
: `https://${selected.source_url}`; 
Linking.openURL(url); 
}} 
> 
<Text style={s.url}>Open Original Recipe Link</Text> 
</TouchableOpacity>
            ) : null}
          </View>
        </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, backgroundColor: cookMode ? '#FEF3C7' : '#F1F5F9', padding: 12, borderRadius: 14, marginBottom: 12 }}>
             <TouchableOpacity
          onPress={() => setCookMode(!cookMode)}
          style={{
            flexShrink: 1,
            backgroundColor: cookMode ? '#FEF3C7' : '#EFF6FF',
            borderWidth: 1,
            borderColor: cookMode ? '#F59E0B' : '#BFDBFE',
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: 10,
          }}
        >
          <Text style={{ fontWeight: '800', fontSize: 15, color: cookMode ? '#B45309' : '#1D4ED8' }}>
            {cookMode ? '👩‍🍳 Cook Mode: ON (Screen Awake)' : '👩‍🍳 Turn On Cook Mode'}
          </Text>
        </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                if (!selected.ingredients?.trim()) {
                  Alert.alert('No Ingredients', `${selected.title} has no ingredients listed.`);
                  return;
                }
                condenseAndAddIngredients(selected.ingredients, 'Added!', `Ingredients for ${selected.title} were added to your Shopping List.`);
              }}
              style={{ backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 }}
            >
              <Text style={{ fontWeight: '800', fontSize: 15, color: '#059669' }}>+ Shop</Text>
            </TouchableOpacity>
            {cookMode ? (
            <TouchableOpacity onPress={() => setCheckedLines({})} style={{ backgroundColor: '#FFF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: '#FDE68A' }}>
              <Text style={[s.back, { fontSize: 13 }]}>Reset Checks</Text>
            </TouchableOpacity>
          ) : null}
        </View>

   <View style={{ backgroundColor: '#FFF', padding: 18, borderRadius: 16, borderWidth: 1.5, borderColor: timerRunning ? '#2563EB' : '#E2E8F0', marginBottom: 16, gap: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <Text style={{ fontSize: 44, fontWeight: '800', color: timerRunning ? '#2563EB' : '#1E293B', letterSpacing: 1 }}>
                ⏰ {formatTimer(timerSec)}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <TouchableOpacity
                  onPress={() => { if (timerSec > 0) setTimerRunning(!timerRunning); }}
                  style={{ backgroundColor: timerRunning ? '#64748B' : '#2563EB', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12 }}
                >
                  <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 17 }}>{timerRunning ? 'Pause' : 'Start'}</Text>
                </TouchableOpacity>
                {timerSec > 0 ? (
                  <TouchableOpacity
                    onPress={() => { setTimerRunning(false); setTimerSec(0); }}
                    style={{ backgroundColor: '#FEE2E2', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 }}
                  >
                    <Text style={[s.del, { fontSize: 16 }]}>Cancel</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {[1, 5, 10, 15].map(mins => (
                  <TouchableOpacity
                    key={mins}
                    onPress={() => setTimerSec(prev => prev + mins * 60)}
                    style={{ backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 }}
                  >
                    <Text style={{ fontWeight: '700', color: '#2563EB', fontSize: 16 }}>+{mins}m</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TextInput
                  style={{ backgroundColor: '#F4F4F6', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, width: 85, fontSize: 16, color: '#2B2D42', textAlign: 'center' }}
                  placeholder="Mins"
                  keyboardType="number-pad"
                  value={customMins}
                  onChangeText={setCustomMins}
                  onSubmitEditing={setCustomTimer}
                />
                <TouchableOpacity
                  onPress={setCustomTimer}
                  style={{ backgroundColor: '#2B2D42', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 }}
                >
                  <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 16 }}>Set</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={s.detailBottomRow}>
            <View style={s.detailBox}>
                        <View style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
            <Text style={[s.boxHeading, { marginBottom: 0 }]}>Ingredients</Text>
            <View style={{ flexDirection: 'row', gap: 4, flexWrap: 'wrap' }}>
                  {[0.5, 1, 2, 3].map(mult => (
                    <TouchableOpacity
                      key={mult}
                      onPress={() => setScale(mult)}
                      style={[s.scaleBtn, scale === mult && s.scaleBtnOn]}
                    >
                      <Text style={[s.scaleTxt, scale === mult && s.scaleTxtOn]}>{mult}x</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              {cookMode && selected.ingredients ? (
                scaleIngredients(selected.ingredients, scale).split('\n').filter(Boolean).map((line, idx) => {
                  const k = `${selected.id}-ing-${idx}`;
                  const done = !!checkedLines[k];
                  return (
                   <TouchableOpacity key={k} onPress={() => toggleLineCheck(k)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
  <Text style={{ fontSize: 16, color: done ? '#2563EB' : '#8D99AE' }}>{done ? '☑' : '☐'}</Text>
                      <Text style={[s.bodyTxt, done && { textDecorationLine: 'line-through', color: '#8D99AE' }]}>{line}</Text>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <Text style={s.bodyTxt}>{scaleIngredients(selected.ingredients, scale) || 'No ingredients listed.'}</Text>
              )}
            </View>

          <View style={s.detailBox}>
            <Text style={s.boxHeading} numberOfLines={1} adjustsFontSizeToFit>Instructions</Text>
 {cookMode && selected.instructions ? (
              selected.instructions.split('\n').filter(Boolean).map((line, idx) => {
                const k = `${selected.id}-step-${idx}`;
                const done = !!checkedLines[k];
                return (
                <TouchableOpacity key={k} onPress={() => toggleLineCheck(k)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
  <Text style={{ fontSize: 16, marginRight: 8, color: done ? '#2563EB' : '#8D99AE' }}>{done ? '☑' : '☐'}</Text>
                    <Text style={[s.boxBody, { flex: 1, color: done ? '#8D99AE' : '#2B2D42', textDecorationLine: done ? 'line-through' : 'none' }]}>{line}</Text>
                  </TouchableOpacity>
                );
              })
            ) : (
              <Text style={s.boxBody}>{selected.instructions || 'No instructions listed.'}</Text>
            )}
          </View>
        </View>

 {selected.notes ? (
          <View style={[s.detailBox, { marginTop: 16, minHeight: 100 }]}>
            <Text style={s.boxHeading}>Recipe Notes</Text>
            <Text style={s.boxBody}>{selected.notes}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );

  if (screen === 'mealplan') return (
    <SafeAreaView style={s.container}>
            <View style={[s.top, { gap: 8 }]}>
        <TouchableOpacity onPress={() => { setPickingDay(null); setScreen('home'); }}>
          <Text style={s.back}>Back</Text>
        </TouchableOpacity>
        <Text style={[s.h1, { flex: 1, textAlign: 'center', fontSize: 22 }]} numberOfLines={1} adjustsFontSizeToFit>Weekly Meal Plan</Text>
        <TouchableOpacity onPress={addWeekToShopList}>
          <Text style={[s.back, { fontSize: 14 }]}>+ Shop Week</Text>
        </TouchableOpacity>
      </View>

      {pickingDay ? (
        <View style={{ flex: 1, padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#2B2D42' }}>
              Pick Recipe for {pickingDay}
            </Text>
            <TouchableOpacity onPress={() => setPickingDay(null)}>
              <Text style={s.del}>Cancel</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={recipes}
            keyExtractor={r => r.id}
            ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#8D99AE', marginTop: 40 }}>No saved recipes yet.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  saveMealPlan({ ...mealPlan, [pickingDay]: item.id });
                  setPickingDay(null);
                }}
                style={{ backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#EEE', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#2B2D42', flex: 1 }}>{item.title}</Text>
                <Text style={{ fontSize: 13, color: '#8D99AE' }}>{item.category || 'Dinner'}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {DAYS.map(day => {
            const assigned = recipes.find(r => r.id === mealPlan[day]);
            return (
              <View
                key={day}
                style={{ backgroundColor: '#FFF', padding: 14, borderRadius: 14, marginBottom: 12, borderWidth: 1, borderColor: '#EEE' }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: '#2563EB' }}>{day}</Text>
                       <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TouchableOpacity onPress={() => setPickingDay(day)}>
                      <Text style={s.back}>{assigned ? 'Change' : '+ Choose Recipe'}</Text>
                    </TouchableOpacity>
                    {assigned ? (
                      <>
                        <TouchableOpacity
                          onPress={() => {
                            if (!assigned.ingredients?.trim()) {
                              Alert.alert('No Ingredients', `${assigned.title} has no ingredients listed yet.`);
                              return;
                            }
                            condenseAndAddIngredients(
                              assigned.ingredients,
                              'Added!',
                              `Ingredients for ${assigned.title} were added to your Shopping List.`
                            );
                          }}
                        >
                          <Text style={[s.back, { color: '#059669' }]}>+ Shop</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => saveMealPlan({ ...mealPlan, [day]: null })}>
                          <Text style={s.del}>Clear</Text>
                        </TouchableOpacity>
                      </>
                    ) : null}
                  </View>
                </View>

                {assigned ? (
                  <TouchableOpacity onPress={() => { setDetailBackScreen('mealplan'); setSelected(assigned); setScreen('detail'); }}>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: '#2B2D42' }}>{assigned.title}</Text>
                    <Text style={{ fontSize: 13, color: '#8D99AE', marginTop: 2 }}>
                      {assigned.category || 'Dinner'}{assigned.cook_time ? ` • ${assigned.cook_time}` : ''}
                    </Text>
                  </TouchableOpacity>
                ) : (

                  <Text style={{ fontSize: 14, color: '#8D99AE', fontStyle: 'italic' }}>No meal planned</Text>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={s.container}>
       <View style={[s.top, { flexDirection: 'column', alignItems: 'stretch', gap: 10 }]}>
        <Text style={[s.h1, { color: '#2563EB', fontSize: 32 }]}>RecipeBay</Text>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <TouchableOpacity
            onPress={() => { setPickingDay(null); setScreen('mealplan'); }}
            style={{ backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 18 }}
          >
            <Text style={[s.back, { fontSize: 13 }]}>🗓️ Meal Plan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setScreen('shop')}
            style={{ backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 18 }}
          >
            <Text style={[s.back, { fontSize: 13 }]}>🛒 Shopping List</Text>
          </TouchableOpacity>
          {session ? (
            <>
              <TouchableOpacity
                onPress={() => supabase.auth.signOut()}
                style={{ backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#CBD5E1', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 18 }}
              >
                <Text style={[s.back, { color: '#334155', fontSize: 13 }]}>Log Out</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={deleteAccount}
                style={{ backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 18 }}
              >
                <Text style={[s.back, { color: '#D9534F', fontSize: 13 }]}>Delete Account</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={() => setShowAuth(true)}
              style={{ backgroundColor: '#2563EB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18 }}
            >
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13 }}>☁️ Cloud Sync</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

 <TextInput
   style={[s.input, { marginHorizontal: 16, marginBottom: 4 }]}
   placeholder="Search title or fridge items..."
   placeholderTextColor="#8D99AE"
   value={search}
   onChangeText={setSearch}
 />

{search.includes(',') ? (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginBottom: 6, backgroundColor: '#EEF6FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
    <Text style={{ fontSize: 12, fontWeight: '600', color: '#1D4ED8' }}>
      🧊 Fridge Match: showing recipes with all {search.split(',').map(t => t.trim()).filter(Boolean).length} ingredients
    </Text>
    <TouchableOpacity onPress={() => setSearch('')}>
      <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563EB' }}>Clear</Text>
    </TouchableOpacity>
  </View>
) : null}

         <View style={{ height: 50, marginBottom: 6 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center', height: 50 }}>
          {['All', '★ Favorites', ...CATEGORIES].map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setSelectedFilter(f)}
              style={[s.chip, selectedFilter === f && s.chipOn]}
            >
              <Text style={[s.chipTxt, selectedFilter === f && s.chipTxtOn]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

    <FlatList data={recipes.filter(r => {
      const terms = search.toLowerCase().split(',').map(t => t.trim()).filter(Boolean);
const haystack = `${r.title || ''} ${r.ingredients || ''}`.toLowerCase();
const matchesSearch = !terms.length || terms.every(term => haystack.includes(term));

      const matchesFilter =
        selectedFilter === 'All' ? true :
        selectedFilter === '★ Favorites' ? r.is_favorite :
        (r.category || 'Dinner') === selectedFilter;
      return matchesSearch && matchesFilter;
    })}
key={gridCols}
numColumns={gridCols}
columnWrapperStyle={{ gap: 12 }}
keyExtractor={i => i.id} contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        ListEmptyComponent={<Text style={s.empty}>No recipes yet. Tap + Add Recipe below!</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={[s.card, { maxWidth: gridCols === 3 ? '31.5%' : '48%' }]}
onPress={() => { setSelected(item); setScreen('detail'); }}>
            {item.image_url ? <Image source={{ uri: item.image_url }} style={s.thumb} /> : <View style={[s.thumb, s.noImg]}> <View style={{ alignItems: 'center' }}>
  <Text style={{ fontSize: 28 }}>🍳</Text>
  <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563EB', marginTop: 4 }}>RecipeBay</Text>
</View>
</View>}

      <View style={{ flex: 1 }}>
        <Text style={s.cardTitle} numberOfLines={1}>{item.title}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 10 }}>
          <Text style={s.tag}>{item.category || 'Dinner'}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(item)}>
            <Text style={{ fontSize: 16, color: item.is_favorite ? '#F4A261' : '#8D99AE', paddingBottom: 8 }}>
              {item.is_favorite ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        </View>

            {(item.cook_time || item.rating > 0) ? (
             <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingBottom: 10 }}>
  {item.cook_time ? (
                  <Text style={{ fontSize: 12, color: '#6B7280', fontWeight: '600' }}>⏱ {item.cook_time}</Text>
                ) : null}
                {item.rating > 0 ? (
                  <Text style={{ fontSize: 12, color: '#F4A261' }}>{'★'.repeat(item.rating)}</Text>
                ) : null}
              </View>
            ) : null}

      </View>

          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={s.fab} onPress={() => setScreen('add')}><Text style={s.btnTxt}>+ Add Recipe</Text></TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF8F5' }, center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  box: { flex: 1, justifyContent: 'center', padding: 24 }, scroll: { padding: 20, paddingBottom: 40 },
  brand: { fontSize: 30, fontWeight: '800', textAlign: 'center', marginBottom: 24, color: '#2B2D42' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  h1: { fontSize: 22, fontWeight: '700', color: '#2B2D42', marginVertical: 8 }, h2: { fontSize: 18, fontWeight: '700', color: '#2563EB', marginTop: 14 },
  back: { color: '#2563EB', fontWeight: '600', fontSize: 16 }, del: { color: '#D62828', fontWeight: '600' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD', borderRadius: 10, padding: 12, marginBottom: 12 },
  area: { minHeight: 110, textAlignVertical: 'top' }, row: { flexDirection: 'row', marginBottom: 12, gap: 8 },
  tab: { flex: 1, padding: 10, backgroundColor: '#EAE4DC', borderRadius: 8, alignItems: 'center' }, tabOn: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#2563EB' },
photo: {
    height: 240,
    backgroundColor: '#F3ECE4',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  full: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
btn: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  btnTxt: { color: '#FFF', fontWeight: '700', fontSize: 16 }, link: { textAlign: 'center', marginTop: 16, color: '#3D405B' }, card: { flex: 1, maxWidth: '31.5%', backgroundColor: '#FFF', borderRadius: 12, marginBottom: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#EEE', }, thumb: { width: '100%', height: 120, backgroundColor: '#F3ECE4', }, noImg: { justifyContent: 'center', alignItems: 'center', }, cardTitle: { fontSize: 15, fontWeight: '700', color: '#2B2D42', paddingHorizontal: 10, paddingTop: 8, }, tag: { fontSize: 12, color: '#8D99AE', paddingHorizontal: 10, paddingBottom: 10, marginTop: 2, },   detailTopRow: {
    flexDirection: 'row',
    gap: 18,
    marginBottom: 18,
    alignItems: 'center',
  },
  detailImg: {
    width: '48%',
    height: 220,
    borderRadius: 14,
    backgroundColor: '#F3ECE4',
  },
  detailTitleBox: {
    flex: 1,
    justifyContent: 'center',
  },
  detailTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2B2D42',
  },
  detailBottomRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'stretch',
  },
  detailBox: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 14,
    padding: 16,
    minHeight: 260,
  },
  boxHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2563EB',
    marginBottom: 10,
  },
  boxBody: {
    fontSize: 15,
    lineHeight: 22,
    color: '#2B2D42',
  },
  url: {
    color: '#3D405B',
    textDecorationLine: 'underline',
    marginTop: 8,
  },

chip: {
  paddingVertical: 6,
  paddingHorizontal: 15,
  borderRadius: 20,
  backgroundColor: '#FFF',
  borderWidth: 1,
  borderColor: '#DDD',
  justifyContent: 'center',
  alignItems: 'center',
},

  chipOn: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  chipTxt: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2B2D42',
  },
  chipTxtOn: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFF',
  },

fab: { 
position: 'absolute', 
bottom: 24, 
right: 20, 
backgroundColor: '#2563EB', 
paddingVertical: 14, 
paddingHorizontal: 22, 
borderRadius: 30, 
elevation: 4, 
}, 

  scaleBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  scaleBtnOn: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  scaleTxt: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
  },
  scaleTxtOn: {
    color: '#FFF',
  },
});


   
