-- ============================================================
-- imports.lua — Lesson 11: importing specialized cars
-- Built after cars (2), jobs (3), maps tables (9), and the
-- tabled inventory (10). New file alongside cars.lua, which
-- is NOT modified. Plain Lua, no game-engine functions.
--
-- "Specialized" = built for one purpose: a taxi cab, a
-- delivery van, an armored SUV, an electric sports car.
-- You don't buy these off a lot — you IMPORT them: pay the
-- price plus an import fee, and the car joins your garage.
--
-- NEW IDEAS IN THIS LESSON
--   1. A catalog table: every importable car is data —
--      price, performance, physical specs, health, and build parts.
--   2. Percentage math: the fee is 15% of the price, so
--      total = price + (price * 15 // 100). The // is
--      integer division — it drops the decimal, so gold
--      stays in whole numbers (no 920.0 gold).
--   3. LIST tables: the garage is numbered slots (1, 2, 3),
--      not named ones. #garage counts it, and a numeric
--      for loop (for i = 1, #garage) walks or searches it.
--   4. Owning vs driving: the garage holds your cars; ONE
--      of them is currentCar — setCar() swaps which.
--
-- Starting values: gold 3000 (a lot of Lesson 3 shifts),
-- your garage holds just the Sedan from Lesson 2.
-- ============================================================

gold = 3000
importFeePercent = 15

-- The import catalog: key -> the car's data
-- Physical figures use metric units; fuel economy is an estimate for each build.
imports = {
    taxiCab = {
        name = "Taxi Cab", price = 800, topSpeed = 110,
        weightKg = 1500, engine = "3.0L V6", engineCC = 2998,
        fuelType = "gasoline", fuelTankLiters = 60,
        fuelConsumptionLPer100Km = 10.5,
        boostType = "naturally aspirated", boostMaxPsi = 0,
        health = 100, jobBonus = 20,
        special = "Taxi shifts pay +20 gold",
    },
    deliveryVan = {
        name = "Delivery Van", price = 1200, topSpeed = 100,
        weightKg = 2200, engine = "2.5L turbo diesel", engineCC = 2499,
        fuelType = "diesel", fuelTankLiters = 80,
        fuelConsumptionLPer100Km = 12.5,
        boostType = "turbo", boostMaxPsi = 22,
        health = 100, jobBonus = 30,
        special = "Delivery shifts pay +30 gold",
    },
    armoredSUV = {
        name = "Armored SUV", price = 2500, topSpeed = 130,
        weightKg = 2600, engine = "5.7L supercharged V8", engineCC = 5663,
        fuelType = "gasoline", fuelTankLiters = 90,
        fuelConsumptionLPer100Km = 21.5,
        boostType = "supercharger", boostMaxPsi = 8,
        health = 200, jobBonus = 0,
        special = "Armored body and supercharged V8: 200 health",
        parts = {
            "5.7L V8 engine",
            "Magnuson supercharger kit",
            "Air-to-water intercooler",
            "Heavy-duty cooling system",
            "Armored body panels",
        },
    },
    zipzap = {
        name = "ZipZap", price = 2000, topSpeed = 180,
        weightKg = 1250, engine = "electric motor", engineCC = 0,
        fuelType = "electric", fuelTankLiters = 0,
        fuelConsumptionLPer100Km = 0, batteryCapacityKWh = 50,
        energyConsumptionKWhPer100Km = 18,
        boostType = "none", boostMaxPsi = 0,
        health = 100, jobBonus = 0,
        special = "Electric: near-silent, fastest thing you own",
    },
    nissanS13 = {
        name = "1991 Nissan Silvia S13", price = 3200, topSpeed = 165,
        weightKg = 1240, engine = "SR20DET turbo inline-four", engineCC = 1998,
        fuelType = "gasoline", fuelTankLiters = 60,
        fuelConsumptionLPer100Km = 11.5,
        boostType = "turbo", boostMaxPsi = 18,
        health = 120, jobBonus = 0,
        special = "JDM street build",
        parts = {
            "JDM SR20DET engine",
            "HKS GT-SS turbo",
            "HKS front-mount intercooler",
            "Nismo 740cc injectors",
            "Apexi Power FC ECU",
            "Tomei exhaust",
            "Nismo clutch and 5-speed transmission",
            "Nismo limited-slip differential",
            "Tein coilovers",
            "Project Mu brakes",
            "Work Emotion CR Kai wheels",
            "Bridgestone Potenza tires",
            "Nismo aero kit",
            "Bride bucket seats",
            "Nismo steering wheel",
        },
    },
    skylineR34 = {
        name = "Nissan Skyline GT-R R34", price = 6000, topSpeed = 195,
        weightKg = 1560, engine = "RB26DETT twin-turbo inline-six", engineCC = 2568,
        fuelType = "gasoline", fuelTankLiters = 65,
        fuelConsumptionLPer100Km = 14.0,
        boostType = "twin-turbo", boostMaxPsi = 18,
        health = 160, jobBonus = 0,
        special = "JDM GT-R build",
        parts = {
            "JDM RB26DETT engine",
            "Nismo N1 turbochargers",
            "Nismo front-mount intercooler",
            "Nismo fuel pumps and injectors",
            "Apexi Power FC ECU",
            "Nismo titanium exhaust",
            "Nismo 6-speed transmission",
            "ATTESA E-TS Pro all-wheel-drive system",
            "Nismo limited-slip differentials",
            "Nismo S-tune suspension",
            "Project Mu brakes",
            "Rays Volk Racing TE37 wheels",
            "Bridgestone Potenza tires",
            "Nismo Z-Tune style aero kit",
            "Bride bucket seats",
            "Nismo steering wheel",
        },
    },
    subaruWrxSti2009 = {
        name = "2009 Subaru WRX STI Edition", price = 4800,
        topSpeed = 180, weightKg = 1480,
        engine = "EJ207 turbo boxer-four", engineCC = 1994,
        fuelType = "gasoline", fuelTankLiters = 60,
        fuelConsumptionLPer100Km = 12.5,
        boostType = "turbo", boostMaxPsi = 20,
        health = 150, jobBonus = 0,
        special = "JDM rally-bred all-wheel-drive build",
        parts = {
            "JDM EJ207 turbocharged boxer engine",
            "HKS GT III RS turbo",
            "HKS front-mount intercooler",
            "HKS Super Power Flow intake",
            "SARD injectors and high-flow fuel pump",
            "HKS F-CON V Pro ECU",
            "Fujitsubo exhaust",
            "STI 6-speed close-ratio transmission",
            "Driver Controlled Center Differential (DCCD)",
            "Cusco limited-slip differentials",
            "Tein Flex coilovers",
            "Endless performance brakes",
            "Rays Volk Racing CE28N wheels",
            "Yokohama Advan Neova tires",
            "STI front lip and rear spoiler",
            "Bride bucket seats",
            "STI steering wheel",
        },
    },
    hondaCRXSir1989 = {
        name = "1989 Honda CR-X SiR", price = 2400,
        topSpeed = 155, weightKg = 1050,
        engine = "B16A DOHC VTEC inline-four", engineCC = 1595,
        fuelType = "gasoline", fuelTankLiters = 45,
        fuelConsumptionLPer100Km = 7.8,
        boostType = "naturally aspirated", boostMaxPsi = 0,
        health = 110, jobBonus = 0,
        special = "Lightweight JDM VTEC build",
        parts = {
            "JDM B16A DOHC VTEC engine",
            "Mugen air intake",
            "Mugen exhaust header",
            "Apexi Power FC engine controller",
            "SARD injectors and fuel pump",
            "Fujitsubo cat-back exhaust",
            "Close-ratio 5-speed manual transmission",
            "ATS limited-slip differential",
            "Tein coilovers",
            "Project Mu brakes",
            "Rays Volk Racing TE37 wheels",
            "Yokohama Advan Neova tires",
            "Mugen CR-X aero kit",
            "Bride bucket seats",
            "Mugen steering wheel",
        },
    },
    toyotaSupraMk4 = {
        name = "Toyota Supra Mk IV (JZA80)", price = 7000,
        topSpeed = 200, weightKg = 1570,
        engine = "2JZ-GTE twin-turbo inline-six", engineCC = 2997,
        fuelType = "gasoline", fuelTankLiters = 70,
        fuelConsumptionLPer100Km = 13.5,
        boostType = "twin-turbo", boostMaxPsi = 18,
        health = 170, jobBonus = 0,
        special = "JDM twin-turbo grand tourer",
        parts = {
            "JDM 2JZ-GTE twin-turbo inline-six",
            "HKS GT-SS turbo upgrade",
            "HKS front-mount intercooler",
            "HKS intake system",
            "SARD injectors and fuel system",
            "Apexi Power FC engine controller",
            "Tomei titanium exhaust",
            "Getrag V160 6-speed manual transmission",
            "TRD limited-slip differential",
            "Tein coilovers",
            "Project Mu brakes",
            "Rays Volk Racing TE37 wheels",
            "Yokohama Advan tires",
            "TRD wide-body aero kit",
            "Bride bucket seats",
            "TRD steering wheel",
        },
    },
    toyotaCelicaGTFour = {
        name = "Toyota Celica GT-Four ST205", price = 4200,
        topSpeed = 175, weightKg = 1420,
        engine = "3S-GTE turbo inline-four", engineCC = 1998,
        fuelType = "gasoline", fuelTankLiters = 68,
        fuelConsumptionLPer100Km = 11.7,
        boostType = "turbo", boostMaxPsi = 17,
        health = 140, jobBonus = 0,
        special = "JDM rally-bred all-wheel-drive build",
        parts = {
            "JDM 3S-GTE turbocharged engine",
            "HKS turbo upgrade",
            "Trust front-mount intercooler",
            "HKS intake system",
            "SARD injectors and fuel pump",
            "Apexi engine controller",
            "Fujitsubo exhaust",
            "Toyota close-ratio 5-speed transmission",
            "GT-Four all-wheel-drive center differential",
            "Cusco limited-slip differential",
            "Tein coilovers",
            "Project Mu brakes",
            "Rays Volk Racing CE28N wheels",
            "Yokohama Advan tires",
            "TRD rally aero kit",
            "Bride bucket seats",
            "TRD steering wheel",
        },
    },
    mitsubishiLancerEvo6 = {
        name = "Mitsubishi Lancer Evolution VI", price = 5000,
        topSpeed = 185, weightKg = 1360,
        engine = "4G63T turbo inline-four", engineCC = 1997,
        fuelType = "gasoline", fuelTankLiters = 50,
        fuelConsumptionLPer100Km = 12.0,
        boostType = "turbo", boostMaxPsi = 20,
        health = 150, jobBonus = 0,
        special = "JDM rally all-wheel-drive build",
        parts = {
            "JDM 4G63T turbocharged engine",
            "HKS turbo upgrade",
            "HKS front-mount intercooler",
            "HKS intake system",
            "SARD injectors and fuel pump",
            "HKS F-CON V Pro ECU",
            "Tomei exhaust",
            "Mitsubishi close-ratio 5-speed transmission",
            "Active Yaw Control (AYC) rear differential",
            "Cusco limited-slip front differential",
            "Tein coilovers",
            "Project Mu brakes",
            "Rays Volk Racing TE37 wheels",
            "Bridgestone Potenza tires",
            "Ralliart rally aero kit",
            "Bride bucket seats",
            "Ralliart steering wheel",
        },
    },
    hyundaiTiburon2003 = {
        name = "2003 Hyundai Tiburon GT (Tuscani)", price = 2600,
        topSpeed = 160, weightKg = 1390,
        engine = "Delta V6", engineCC = 2656,
        fuelType = "gasoline", fuelTankLiters = 55,
        fuelConsumptionLPer100Km = 10.5,
        boostType = "turbo", boostMaxPsi = 10,
        health = 120, jobBonus = 0,
        special = "KDM V6 coupe build",
        parts = {
            "Korean-market 2.7L Delta V6",
            "HKS GT-RS turbo conversion",
            "HKS front-mount intercooler",
            "Hyundai Mobis performance intake",
            "SARD injectors and fuel pump",
            "Apexi engine controller",
            "KDM stainless cat-back exhaust",
            "Hyundai 6-speed manual transmission",
            "Hyundai Mobis limited-slip differential",
            "Tein Flex coilovers",
            "Mando performance brakes",
            "Enkei wheels",
            "Nexen N Fera tires",
            "KDM Tuscani aero kit",
            "Bride bucket seats",
            "Hyundai Mobis sport steering wheel",
        },
    },
    kiaStingerGT2018 = {
        name = "2018 Kia Stinger GT", price = 7000,
        topSpeed = 190, weightKg = 1850,
        engine = "Lambda II twin-turbo V6", engineCC = 3342,
        fuelType = "gasoline", fuelTankLiters = 60,
        fuelConsumptionLPer100Km = 12.5,
        boostType = "twin-turbo", boostMaxPsi = 18,
        health = 160, jobBonus = 0,
        special = "KDM twin-turbo sport sedan build",
        parts = {
            "Korean-market 3.3L Lambda II twin-turbo V6",
            "Kia GT upgraded turbochargers",
            "HKS charge-air intercoolers",
            "Kia GT performance intake",
            "Hyundai Mobis high-flow fuel system",
            "KDM ECU calibration",
            "Kia GT cat-back exhaust",
            "Kia 8-speed automatic transmission",
            "Mando electronic limited-slip differential",
            "Mando adaptive suspension",
            "Mando performance brakes",
            "Enkei wheels",
            "Hankook Ventus tires",
            "Kia GT aero package",
            "Kia GT sport seats",
            "Hyundai Mobis sport steering wheel",
        },
    },
    nissan240sx1990 = {
        name = "1990 Nissan 240SX (S13)", price = 3000,
        topSpeed = 165, weightKg = 1250,
        engine = "SR20DET turbo inline-four swap", engineCC = 1998,
        fuelType = "gasoline", fuelTankLiters = 60,
        fuelConsumptionLPer100Km = 11.5,
        boostType = "turbo", boostMaxPsi = 18,
        health = 120, jobBonus = 0,
        special = "JDM SR20DET-swapped S-chassis build",
        parts = {
            "JDM SR20DET turbocharged engine swap",
            "HKS GT-SS turbo",
            "HKS front-mount intercooler",
            "HKS intake system",
            "Nismo injectors and fuel pump",
            "Apexi Power FC engine controller",
            "Tomei exhaust",
            "Nismo 5-speed manual transmission",
            "Nismo limited-slip differential",
            "Tein coilovers",
            "Project Mu brakes",
            "Rays Volk Racing TE37 wheels",
            "Yokohama Advan tires",
            "Nismo aero kit",
            "Bride bucket seats",
            "Nismo steering wheel",
        },
    },
    datsun280zx1983 = {
        name = "1983 Datsun 280ZX Turbo (S130)", price = 2800,
        topSpeed = 155, weightKg = 1450,
        engine = "L28ET turbo inline-six", engineCC = 2753,
        fuelType = "gasoline", fuelTankLiters = 80,
        fuelConsumptionLPer100Km = 12.5,
        boostType = "turbo", boostMaxPsi = 10,
        health = 130, jobBonus = 0,
        special = "Classic Datsun turbo grand tourer",
        parts = {
            "JDM L28ET turbocharged inline-six",
            "HKS turbocharger and wastegate",
            "Trust front-mount intercooler",
            "HKS intake system",
            "Nismo fuel injectors and pump",
            "Apexi engine controller",
            "Fujitsubo stainless exhaust",
            "Nissan close-ratio 5-speed manual transmission",
            "Nismo limited-slip differential",
            "Tein suspension conversion",
            "Project Mu brakes",
            "Rays mesh wheels",
            "Yokohama Advan tires",
            "Datsun Works-style aero package",
            "Bride bucket seats",
            "Datsun factory sport steering wheel",
        },
    },
    hondaPreludeSi4WS1989 = {
        name = "1989 Honda Prelude Si 4WS", price = 2600,
        topSpeed = 155, weightKg = 1210,
        engine = "B20A5 DOHC inline-four", engineCC = 1958,
        fuelType = "gasoline", fuelTankLiters = 60,
        fuelConsumptionLPer100Km = 9.5,
        boostType = "turbo", boostMaxPsi = 8,
        health = 120, jobBonus = 0,
        special = "Mechanical four-wheel-steering (4WS) coupe build",
        parts = {
            "Honda B20A5 DOHC engine",
            "Mugen intake system",
            "HKS turbo conversion",
            "HKS intercooler",
            "SARD injectors and fuel pump",
            "Apexi engine controller",
            "Fujitsubo exhaust",
            "Honda close-ratio 5-speed transmission",
            "Honda mechanical 4WS rear-steering system",
            "Cusco limited-slip differential",
            "Tein coilovers",
            "Project Mu brakes",
            "Enkei wheels",
            "Yokohama Advan tires",
            "Mugen Prelude aero kit",
            "Bride bucket seats",
            "Mugen steering wheel",
        },
    },
}

-- The garage: a LIST of car names you own
garage = { "Sedan" }

local AMBIENT_TEMP_C = 20

-- Per-vehicle state: switching cars must not refill or repair them.
vehicleStates = {
    sedan = { fuel = 80, chargeKWh = 0, temperatureC = AMBIENT_TEMP_C, health = 100 },
}

local sedan = {
    name = "Sedan", topSpeed = 120, weightKg = 1450,
    engine = "2.0L inline-four", engineCC = 1998,
    fuelType = "gasoline", fuelTankLiters = 100,
    fuelConsumptionLPer100Km = 9.0,
    boostType = "naturally aspirated", boostMaxPsi = 0,
    health = 100, special = "Your first car",
}

-- The car you're in right now (starts as the Sedan)
currentCarKey = "sedan"
currentCar = {
    name = sedan.name,
    topSpeed = sedan.topSpeed,
    weightKg = sedan.weightKg,
    engine = sedan.engine,
    engineCC = sedan.engineCC,
    fuelType = sedan.fuelType,
    fuelTankLiters = sedan.fuelTankLiters,
    fuelConsumptionLPer100Km = sedan.fuelConsumptionLPer100Km,
    boostType = sedan.boostType,
    boostMaxPsi = sedan.boostMaxPsi,
    boostPsi = 0,
    temperatureC = vehicleStates.sedan.temperatureC,
    fuel = vehicleStates.sedan.fuel,
    chargeKWh = vehicleStates.sedan.chargeKWh,
    health = vehicleStates.sedan.health,
    special = sedan.special,
    parts = {},
}

local function saveCurrentCarState()
    local state = vehicleStates[currentCarKey]
    if state then
        state.fuel = currentCar.fuel
        state.chargeKWh = currentCar.chargeKWh
        state.temperatureC = currentCar.temperatureC
        state.health = currentCar.health
    end
end

local function loadCurrentCar(carKey, definition)
    local state = vehicleStates[carKey]
    currentCarKey = carKey
    currentCar = {
        name = definition.name,
        topSpeed = definition.topSpeed,
        weightKg = definition.weightKg,
        engine = definition.engine,
        engineCC = definition.engineCC,
        fuelType = definition.fuelType,
        fuelTankLiters = definition.fuelTankLiters,
        fuelConsumptionLPer100Km = definition.fuelConsumptionLPer100Km,
        boostType = definition.boostType,
        boostMaxPsi = definition.boostMaxPsi,
        boostPsi = 0,
        batteryCapacityKWh = definition.batteryCapacityKWh,
        energyConsumptionKWhPer100Km = definition.energyConsumptionKWhPer100Km,
        temperatureC = state.temperatureC,
        fuel = state.fuel,
        chargeKWh = state.chargeKWh,
        health = state.health,
        special = definition.special,
        parts = definition.parts or {},
    }
end

local function currentEnergyStatus()
    if currentCar.fuelType == "electric" then
        return string.format("Charge: %.1f kWh", currentCar.chargeKWh)
    end
    return string.format("Fuel: %.2f L", currentCar.fuel)
end

-- ============================================================
-- OWNERSHIP — search the list for a name
-- ============================================================
function ownsCar(carName)
    for i = 1, #garage do
        if garage[i] == carName then
            return true
        end
    end
    return false
end

-- ============================================================
-- IMPORT — check (listed? owned? gold?) -> move -> report
-- total = price + fee, and the fee is a percentage
-- ============================================================
function importCar(carKey)
    local car = imports[carKey]
    if car == nil then
        print("The importer can't get a: " .. carKey)
    elseif ownsCar(car.name) then
        print("You already own a " .. car.name .. ".")
    else
        local fee = car.price * importFeePercent // 100
        local total = car.price + fee
        if gold < total then
            print("Not enough gold: " .. car.name .. " is " .. car.price ..
                  " + " .. fee .. " import fee = " .. total .. ".")
        else
            gold = gold - total
            garage[#garage + 1] = car.name
            vehicleStates[carKey] = {
                fuel = car.fuelTankLiters,
                chargeKWh = car.batteryCapacityKWh or 0,
                temperatureC = AMBIENT_TEMP_C,
                health = car.health,
            }
            print("Imported! " .. car.name .. " for " .. total ..
                  " gold (" .. fee .. " fee). Gold: " .. gold)
            print("Special: " .. car.special)
        end
    end
end

-- ============================================================
-- SET CAR — swap which owned car you're driving.
-- Fuel and health stay with each car when you switch.
-- ============================================================
function setCar(carKey)
    local car = imports[carKey]
    if carKey == "sedan" then
        saveCurrentCarState()
        loadCurrentCar("sedan", sedan)
        print("You're in the Sedan. " .. currentEnergyStatus() ..
              " | Health: " .. currentCar.health)
    elseif car == nil then
        print("No such car: " .. carKey)
    elseif not ownsCar(car.name) then
        print("You don't own the " .. car.name .. ". Import it first.")
    else
        saveCurrentCarState()
        loadCurrentCar(carKey, car)
        print("You're in the " .. car.name .. ". " ..
              currentEnergyStatus() .. " | Health: " .. currentCar.health)
    end
end

-- ============================================================
-- DISPLAY — the garage list, numbered
-- ============================================================
function showGarage()
    print("Garage (" .. #garage .. " cars) | Gold: " .. gold)
    for i = 1, #garage do
        print(i .. ". " .. garage[i])
    end
    print("Current car: " .. currentCar.name ..
          " | Top speed: " .. currentCar.topSpeed ..
          " | Special: " .. currentCar.special)
end

function showVehicleSpecs()
    print(string.format("%s | Curb weight: %.0f kg | Engine: %s (%d cc)",
        currentCar.name, currentCar.weightKg, currentCar.engine, currentCar.engineCC))
    if currentCar.fuelType == "electric" then
        print(string.format("Battery: %.1f / %.1f kWh | Consumption: %.1f kWh/100 km",
            currentCar.chargeKWh, currentCar.batteryCapacityKWh,
            currentCar.energyConsumptionKWhPer100Km))
    else
        print(string.format("Fuel: %.2f / %.1f L | Consumption: %.1f L/100 km",
            currentCar.fuel, currentCar.fuelTankLiters,
            currentCar.fuelConsumptionLPer100Km))
    end
end

local function gaugeBar(value, maximum)
    local ratio = math.max(0, math.min(1, value / maximum))
    local filled = math.floor(ratio * 10 + 0.5)
    return "[" .. string.rep("#", filled) .. string.rep("-", 10 - filled) .. "]"
end

local function temperatureStatus(temperatureC)
    if temperatureC < 60 then
        return "COLD"
    elseif temperatureC <= 105 then
        return "NORMAL"
    elseif temperatureC <= 120 then
        return "HOT"
    end
    return "OVERHEAT"
end

function showVehicleGauges()
    if currentCar.fuelType == "electric" then
        local chargePercent = currentCar.chargeKWh / currentCar.batteryCapacityKWh
        print(string.format("Battery gauge: %s %.0f%% | %.1f / %.1f kWh",
            gaugeBar(currentCar.chargeKWh, currentCar.batteryCapacityKWh),
            chargePercent * 100, currentCar.chargeKWh, currentCar.batteryCapacityKWh))
        print(string.format("Motor temperature: %.1f C | %s",
            currentCar.temperatureC, temperatureStatus(currentCar.temperatureC)))
    else
        local fuelPercent = currentCar.fuel / currentCar.fuelTankLiters
        local fuelStatus = fuelPercent <= 0 and "EMPTY"
            or fuelPercent <= 0.15 and "LOW" or "OK"
        print(string.format("Fuel gauge: %s %.0f%% | %.1f / %.1f L | %s",
            gaugeBar(currentCar.fuel, currentCar.fuelTankLiters),
            fuelPercent * 100, currentCar.fuel, currentCar.fuelTankLiters, fuelStatus))
        print(string.format("Engine temperature: %.1f C | %s",
            currentCar.temperatureC, temperatureStatus(currentCar.temperatureC)))
    end
    if currentCar.boostMaxPsi > 0 then
        print(string.format("%s boost gauge: %s %.1f / %.1f psi",
            currentCar.boostType, gaugeBar(currentCar.boostPsi, currentCar.boostMaxPsi),
            currentCar.boostPsi, currentCar.boostMaxPsi))
    else
        print("Boost gauge: not equipped")
    end
end

function driveCurrentCar(distanceKm, throttlePercent)
    if type(distanceKm) ~= "number" or distanceKm <= 0
        or distanceKm == math.huge or distanceKm ~= distanceKm then
        print("Distance must be a positive number of kilometers.")
        return false
    end
    if throttlePercent == nil then throttlePercent = 50 end
    if type(throttlePercent) ~= "number" or throttlePercent < 0
        or throttlePercent > 100 or throttlePercent ~= throttlePercent then
        print("Throttle must be a number from 0 to 100.")
        return false
    end

    local amountNeeded
    local available
    local unit
    local loadMultiplier = 0.6 + throttlePercent / 100 * 0.8
    if currentCar.fuelType == "electric" then
        amountNeeded = currentCar.energyConsumptionKWhPer100Km
            * distanceKm / 100 * loadMultiplier
        available = currentCar.chargeKWh
        unit = "kWh"
    else
        amountNeeded = currentCar.fuelConsumptionLPer100Km
            * distanceKm / 100 * loadMultiplier
        available = currentCar.fuel
        unit = "L"
    end

    if amountNeeded > available then
        print(string.format("Not enough %s: %.2f needed, %.2f available.",
            unit, amountNeeded, available))
        return false
    end

    if currentCar.fuelType == "electric" then
        currentCar.chargeKWh = currentCar.chargeKWh - amountNeeded
    else
        currentCar.fuel = currentCar.fuel - amountNeeded
    end
    local operatingTempC = currentCar.fuelType == "electric" and 60 or 92
    local warmup = 1 - math.exp(-distanceKm / 12)
    currentCar.temperatureC = currentCar.temperatureC
        + (operatingTempC - currentCar.temperatureC) * warmup
    currentCar.boostPsi = currentCar.boostMaxPsi * throttlePercent / 100
    saveCurrentCarState()
    print(string.format("Drove %.1f km at %.0f%% throttle and used %.2f %s.",
        distanceKm, throttlePercent, amountNeeded, unit))
    return true
end

function coolCurrentCar(minutes)
    if type(minutes) ~= "number" or minutes <= 0
        or minutes == math.huge or minutes ~= minutes then
        print("Cooldown time must be a positive number of minutes.")
        return false
    end

    local cooling = math.exp(-minutes / 15)
    currentCar.temperatureC = AMBIENT_TEMP_C
        + (currentCar.temperatureC - AMBIENT_TEMP_C) * cooling
    currentCar.boostPsi = 0
    saveCurrentCarState()
    print(string.format("Cooled down for %.1f minutes.", minutes))
    return true
end

-- DISPLAY — the current vehicle's installed build parts
function showVehicleBuild()
    print(currentCar.name .. " build:")
    if #currentCar.parts == 0 then
        print("No listed build parts.")
        return
    end
    for i = 1, #currentCar.parts do
        print(i .. ". " .. currentCar.parts[i])
    end
end

-- ============================================================
-- TRY IT — import the job cars, get refused on the SUV
-- ============================================================
showGarage()              -- 1 car: the Sedan
importCar("taxiCab")      -- 800 + 120 fee = 920 -> gold 2080
importCar("taxiCab")      -- refused: already in the garage
importCar("armoredSUV")   -- refused: 2875 total, you have 2080
importCar("deliveryVan")  -- 1200 + 180 fee = 1380 -> gold 700
importCar("hoverboard")   -- refused: the importer can't get one
setCar("deliveryVan")     -- full tank 80, ready to work
setCar("armoredSUV")      -- refused: you don't own it
showGarage()              -- 3 cars, current: Delivery Van
