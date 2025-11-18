"use client";

import type { ReactNode } from "react";
import type { UseChatHelpers } from "ai-sdk/react";
import type { ChatMessage } from "@/lib/types";

export type PluginToolbarItem = {
  /** Unique identifier for the plugin */
  id: string;
  /** Display name for the toolbar button */
  name: string;
  /** Description of what the plugin does */
  description: string;
  /** Icon component to render in the toolbar */
  icon: ReactNode;
  /** Handler function called when the button is clicked */
  onClick: (context: PluginContext) => void;
  /** Optional: Whether the button should be disabled in certain contexts */
  isDisabled?: (context: PluginContext) => boolean;
};

export type PluginContext = {
  /** AI chat send message function */
  sendMessage: UseChatHelpers<ChatMessage>["sendMessage"];
  /** Current chat messages */
  messages: ChatMessage[];
  /** Additional context data */
  [key: string]: any;
};

export type Plugin = {
  /** Unique identifier for the plugin */
  id: string;
  /** Plugin name */
  name: string;
  /** Plugin version */
  version: string;
  /** Plugin description */
  description: string;
  /** Author information */
  author?: string;
  /** Toolbar items contributed by the plugin */
  toolbarItems: PluginToolbarItem[];
};

class PluginRegistry {
  private plugins: Plugin[] = [];
  private toolbarItems: PluginToolbarItem[] = [];

  /** Register a new plugin */
  registerPlugin(plugin: Plugin): void {
    // Check if plugin with same id already exists
    const existingPluginIndex = this.plugins.findIndex(p => p.id === plugin.id);
    if (existingPluginIndex !== -1) {
      // Replace existing plugin
      this.plugins[existingPluginIndex] = plugin;
    } else {
      // Add new plugin
      this.plugins.push(plugin);
    }

    // Update toolbar items
    this.updateToolbarItems();
  }

  /** Unregister a plugin */
  unregisterPlugin(pluginId: string): void {
    this.plugins = this.plugins.filter(p => p.id !== pluginId);
    this.updateToolbarItems();
  }

  /** Get all registered plugins */
  getPlugins(): Plugin[] {
    return [...this.plugins];
  }

  /** Get all toolbar items from all plugins */
  getToolbarItems(): PluginToolbarItem[] {
    return [...this.toolbarItems];
  }

  /** Update the toolbar items list */
  private updateToolbarItems(): void {
    this.toolbarItems = this.plugins
      .flatMap(plugin => plugin.toolbarItems)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
}

/** Singleton instance of PluginRegistry */
export const pluginRegistry = new PluginRegistry();