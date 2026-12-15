// Item definitions — generated from server/resources/[gameplay]/inventory/shared/items.lua
// on 2026-12-10 by regex extraction (no hand transcription), including descriptions
// the older packages/shared mirror dropped. weight is per single item, in kg;
// usable items carry an effect the server validates.

export interface ItemDef {
  id: string;
  label: string;
  weight: number; // kg per single item
  usable: boolean;
  effect?: string;
  amount?: number;
  description: string;
}

export const ITEMS: ItemDef[] = [
  { id: 'water', label: 'Water Bottle', weight: 0.5, usable: true, effect: 'drink', amount: 25, description: 'A bottle of water. Keeps you going out there.' },
  { id: 'sandwich', label: 'Sandwich', weight: 0.3, usable: true, effect: 'eat', amount: 35, description: 'Gas-station sandwich. Better than nothing.' },
  { id: 'coffee', label: 'Coffee', weight: 0.3, usable: true, effect: 'drink', amount: 15, description: 'Hot coffee, black.' },
  { id: 'donut', label: 'Donut', weight: 0.2, usable: true, effect: 'eat', amount: 15, description: 'A glazed donut from the 24/7.' },
  { id: 'bandage', label: 'Bandage', weight: 0.1, usable: true, effect: 'heal', amount: 25, description: 'Stops the bleeding, patches small wounds.' },
  { id: 'medkit', label: 'First Aid Kit', weight: 1.5, usable: true, effect: 'heal', amount: 100, description: 'Proper first aid kit. Restores a lot of health.' },
  { id: 'phone', label: 'Phone', weight: 0.2, usable: false, description: 'Your phone. The phone resource will use this later.' },
  { id: 'radio', label: 'Radio', weight: 0.4, usable: false, description: 'A handheld radio.' },
  { id: 'repairkit', label: 'Repair Kit', weight: 2.5, usable: false, description: 'Basic tools and parts. Vehicle repairs will use this later.' },
  { id: 'toolbox', label: 'Toolbox', weight: 3.0, usable: false, description: 'A heavy toolbox. Mechanic jobs will use this later.' },
  { id: 'lockpick', label: 'Lockpick', weight: 0.1, usable: false, description: 'A bent piece of metal with ambitions.' },
  { id: 'fuelcan', label: 'Fuel Can', weight: 5.0, usable: false, description: 'A jerry can of fuel. The fuel system will use this later.' },
  { id: 'glock19', label: 'Glock 19', weight: 1.2, usable: false, description: 'A compact 9mm pistol.' },
  { id: 'machete', label: 'Machete', weight: 1.5, usable: false, description: 'A long bush blade.' },
  { id: 'bearspray', label: 'Bear Spray', weight: 0.4, usable: true, effect: 'spray', amount: 1, description: 'Pepper spray, bear strength. One good blast per can.' },
  { id: 'blackdraco', label: 'Mythical Black Draco', weight: 3.5, usable: false, description: 'A short rifle wrapped in myth and matte black.' },
  { id: 'mini223', label: 'GeePee 223', weight: 3.0, usable: false, description: 'A compact rifle chambered in .223.' },
  { id: 'rightturbo', label: 'Right Turbo', weight: 4.0, usable: false, description: 'A turbocharger. The right one. Mechanic work will use this later.' },
  { id: 'grapeblunt', label: 'High Times', weight: 0.1, usable: true, effect: 'smoke', amount: 1, description: 'Grape kush, high times. Strictly recreational.' },
  { id: 'kevlarvest', label: 'Kevlar Vest', weight: 3.0, usable: false, description: 'A ballistic vest. Heavy, reassuring, currently just luggage.' },
  { id: 'halfhalf', label: 'Guccilucci', weight: 0.2, usable: true, effect: 'drink', amount: 25, description: 'Half and half, Guccilucci style. Good anywhere, any time.' },
];

export const ITEM_BY_ID: Record<string, ItemDef> = Object.fromEntries(
  ITEMS.map((item) => [item.id, item]),
);

/** Inventory tuning (Lua: InventoryConfig). */
export const INVENTORY = {
  maxWeightKg: 30.0, // kg a character can carry
  starterItems: [
    { item: 'water', count: 2 },
    { item: 'sandwich', count: 1 },
    { item: 'phone', count: 1 },
  ],
} as const;
