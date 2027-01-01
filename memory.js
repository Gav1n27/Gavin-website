
import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY
} from "./supabase-config.js";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

// ACCOUNT FUNCTIONS

export async function signUp(email, password) {
  return await supabase.auth.signUp({
    email,
    password
  });
}

export async function signIn(email, password) {
  return await supabase.auth.signInWithPassword({
    email,
    password
  });
}

export async function signOut() {
  return await supabase.auth.signOut();
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

// MEMORY FUNCTIONS

export async function saveMemory(namespace, key, data) {
  const user = await getCurrentUser();

  if (!user) throw new Error("Please log in first.");

  const { data: result, error } = await supabase
    .from("memory_items")
    .upsert({
      user_id: user.id,
      namespace,
      item_key: key,
      data,
      updated_at: new Date().toISOString()
    }, {
      onConflict: "user_id,namespace,item_key"
    })
    .select()
    .single();

  if (error) throw error;
  return result;
}

export async function getMemory(namespace, key) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please log in first.");

  const { data, error } = await supabase
    .from("memory_items")
    .select("*")
    .eq("user_id", user.id)
    .eq("namespace", namespace)
    .eq("item_key", key)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function listMemories(namespace) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please log in first.");

  let query = supabase
    .from("memory_items")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (namespace) {
    query = query.eq("namespace", namespace);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function deleteMemory(namespace, key) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please log in first.");

  const { error } = await supabase
    .from("memory_items")
    .delete()
    .eq("user_id", user.id)
    .eq("namespace", namespace)
    .eq("item_key", key);

  if (error) throw error;
}
