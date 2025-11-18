"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useState, useEffect } from "react";
import { pluginRegistry, type Plugin } from "@/lib/plugins/registry";

export type PluginProviderProps = {
  children: ReactNode;
  /** Initial plugins to register */
  initialPlugins?: Plugin[];
};

export type PluginContextType = {
  /** Registered plugins */
  plugins: Plugin[];
  /** Register a new plugin */
  registerPlugin: (plugin: Plugin) => void;
  /** Unregister a plugin */
  unregisterPlugin: (pluginId: string) => void;
};

const PluginContext = createContext<PluginContextType | undefined>(undefined);

export const PluginProvider: React.FC<PluginProviderProps> = ({ children, initialPlugins = [] }) => {
  const [plugins, setPlugins] = useState<Plugin[]>([]);

  useEffect(() => {
    // Register initial plugins
    initialPlugins.forEach(plugin => {
      pluginRegistry.registerPlugin(plugin);
    });

    // Update plugins state
    setPlugins(pluginRegistry.getPlugins());

    // Optional: Set up a way to listen for plugin changes
    // For simplicity, we're not implementing event listeners here
    // but could be added if needed for dynamic plugin loading

    return () => {
      // Cleanup: Unregister all initial plugins
      // Note: This might not be desired in all cases
      // initialPlugins.forEach(plugin => {
      //   pluginRegistry.unregisterPlugin(plugin.id);
      // });
    };
  }, [initialPlugins]);

  const registerPlugin = (plugin: Plugin) => {
    pluginRegistry.registerPlugin(plugin);
    setPlugins(pluginRegistry.getPlugins());
  };

  const unregisterPlugin = (pluginId: string) => {
    pluginRegistry.unregisterPlugin(pluginId);
    setPlugins(pluginRegistry.getPlugins());
  };

  return (
    <PluginContext.Provider value={{ plugins, registerPlugin, unregisterPlugin }}>
      {children}
    </PluginContext.Provider>
  );
};

export const usePlugins = (): PluginContextType => {
  const context = useContext(PluginContext);
  if (!context) {
    throw new Error("usePlugins must be used within a PluginProvider");
  }
  return context;
};