-- Headless checks for the garage state in imports.lua.

dofile("resources/cars/imports.lua")

local function same(got, want, message)
    assert(got == want, message .. ": got " .. tostring(got) ..
           ", want " .. tostring(want))
end

setCar("deliveryVan")
currentCar.fuel = 31
currentCar.health = 72

setCar("sedan")
same(currentCar.fuel, 80, "the Sedan keeps its starting fuel")
same(currentCar.health, 100, "the Sedan keeps its starting health")

setCar("deliveryVan")
same(currentCar.fuel, 31, "the Delivery Van retains fuel after switching")
same(currentCar.health, 72, "the Delivery Van retains condition after switching")

setCar("armoredSUV")
same(currentCarKey, "deliveryVan", "an unowned vehicle cannot replace the current car")
same(currentCar.fuel, 31, "a refused switch does not change current fuel")

setCar("taxiCab")
same(currentCar.fuel, imports.taxiCab.fuelTankLiters,
     "an imported car starts with a full tank")
same(currentCar.health, imports.taxiCab.health, "an imported car starts at full health")

gold = 100000
for key, vehicle in pairs(imports) do
    assert(vehicle.weightKg > 0, key .. " has a curb weight")
    assert(type(vehicle.engine) == "string" and vehicle.engineCC >= 0,
           key .. " has engine details")
    assert(type(vehicle.boostType) == "string" and vehicle.boostMaxPsi >= 0,
           key .. " has boost gauge settings")
    assert(vehicle.fuelTankLiters >= 0 and vehicle.fuelConsumptionLPer100Km >= 0,
           key .. " has fuel specifications")
    if vehicle.fuelType == "electric" then
        assert(vehicle.batteryCapacityKWh > 0
               and vehicle.energyConsumptionKWhPer100Km > 0,
               key .. " has battery specifications")
    else
        assert(vehicle.fuelTankLiters > 0 and vehicle.fuelConsumptionLPer100Km > 0,
               key .. " has combustion fuel specifications")
    end
end

importCar("nissanS13")
importCar("skylineR34")
importCar("subaruWrxSti2009")
importCar("armoredSUV")

setCar("nissanS13")
same(currentCar.name, "1991 Nissan Silvia S13", "the S13 is in the import catalog")
assert(#currentCar.parts >= 15, "the S13 has a complete listed JDM build")
assert(table.concat(currentCar.parts, " "):find("SR20DET", 1, true),
       "the S13 build includes its JDM engine")
same(currentCar.fuelTankLiters, 60, "the S13 tank capacity is shown in liters")
same(driveCurrentCar(100), true, "the S13 can complete a 100 km trip")
assert(math.abs(currentCar.fuel - 48.5) < 0.001,
       "the S13 trip uses its listed fuel consumption")
same(currentCar.boostPsi, 9, "the S13 turbo gauge responds to 50% throttle")
local warmedEngineTemp = currentCar.temperatureC
assert(warmedEngineTemp > 20 and warmedEngineTemp <= 92,
       "driving warms the engine to a safe operating temperature")
local turboGaugeOutput = {}
local turboGaugePrint = print
print = function(line)
    turboGaugeOutput[#turboGaugeOutput + 1] = line
end
showVehicleGauges()
print = turboGaugePrint
local turboGaugeText = table.concat(turboGaugeOutput, "\n")
assert(turboGaugeText:find("turbo boost gauge:", 1, true)
       and turboGaugeText:find("9.0 / 18.0 psi", 1, true),
       "turbo gauges display current and maximum boost")
setCar("deliveryVan")
setCar("nissanS13")
assert(math.abs(currentCar.fuel - 48.5) < 0.001,
       "driving fuel use persists when switching vehicles")
same(currentCar.temperatureC, warmedEngineTemp,
     "engine temperature persists when switching vehicles")
same(driveCurrentCar(1000), false, "a trip beyond the remaining fuel is refused")
same(driveCurrentCar(-1), false, "a negative trip distance is refused")
same(driveCurrentCar(10, 101), false, "throttle above 100% is refused")
assert(math.abs(currentCar.fuel - 48.5) < 0.001,
       "refused trips do not change fuel")
same(coolCurrentCar(10), true, "the engine can cool while parked")
assert(currentCar.temperatureC < warmedEngineTemp,
       "cooldown lowers the engine temperature")
local gasGaugeOutput = {}
local gasGaugePrint = print
print = function(line)
    gasGaugeOutput[#gasGaugeOutput + 1] = line
end
showVehicleGauges()
print = gasGaugePrint
local gasGaugeText = table.concat(gasGaugeOutput, "\n")
assert(gasGaugeText:find("Fuel gauge:", 1, true)
       and gasGaugeText:find("Engine temperature:", 1, true),
       "gas gauges show fuel and engine temperature")
local gasSpecs = {}
local gasOriginalPrint = print
print = function(line)
    gasSpecs[#gasSpecs + 1] = line
end
showVehicleSpecs()
print = gasOriginalPrint
local gasSpecsText = table.concat(gasSpecs, "\n")
assert(gasSpecsText:find("Curb weight:", 1, true)
       and gasSpecsText:find("L/100 km", 1, true),
       "gas vehicle specs display weight and fuel economy")

setCar("armoredSUV")
same(currentCar.boostType, "supercharger", "the SUV uses a supercharger")
same(driveCurrentCar(10, 75), true, "the SUV can drive under supercharger boost")
same(currentCar.boostPsi, 6, "the supercharger gauge follows throttle")
local superchargerGauges = {}
local superchargerPrint = print
print = function(line)
    superchargerGauges[#superchargerGauges + 1] = line
end
showVehicleGauges()
print = superchargerPrint
assert(table.concat(superchargerGauges, "\n"):find("supercharger boost gauge:", 1, true),
       "the gauge identifies supercharger boost")

setCar("skylineR34")
same(currentCar.name, "Nissan Skyline GT-R R34", "the R34 is in the import catalog")
assert(#currentCar.parts >= 15, "the R34 has a complete listed JDM build")
assert(table.concat(currentCar.parts, " "):find("RB26DETT", 1, true),
       "the R34 build includes its JDM engine")
same(currentCar.boostType, "twin-turbo", "the R34 is configured for twin-turbo boost")
same(driveCurrentCar(20, 100), true, "the R34 can drive at full throttle")
same(currentCar.boostPsi, currentCar.boostMaxPsi,
     "the twin-turbo gauge reaches its configured boost")

setCar("subaruWrxSti2009")
same(currentCar.name, "2009 Subaru WRX STI Edition",
     "the 2009 WRX STI is in the import catalog")
assert(#currentCar.parts >= 15, "the WRX STI has a complete listed JDM build")
assert(table.concat(currentCar.parts, " "):find("EJ207", 1, true),
       "the WRX STI build includes its JDM engine")

local additionalBuilds = {
    { key = "hondaCRXSir1989", name = "1989 Honda CR-X SiR", engine = "B16A" },
    { key = "toyotaSupraMk4", name = "Toyota Supra Mk IV (JZA80)", engine = "2JZ-GTE" },
    { key = "toyotaCelicaGTFour", name = "Toyota Celica GT-Four ST205", engine = "3S-GTE" },
    { key = "mitsubishiLancerEvo6", name = "Mitsubishi Lancer Evolution VI", engine = "4G63T" },
    { key = "hyundaiTiburon2003", name = "2003 Hyundai Tiburon GT (Tuscani)", engine = "Delta V6" },
    { key = "kiaStingerGT2018", name = "2018 Kia Stinger GT", engine = "Lambda II" },
    { key = "nissan240sx1990", name = "1990 Nissan 240SX (S13)", engine = "SR20DET" },
    { key = "datsun280zx1983", name = "1983 Datsun 280ZX Turbo (S130)", engine = "L28ET" },
    { key = "hondaPreludeSi4WS1989", name = "1989 Honda Prelude Si 4WS", engine = "B20A5" },
}

for _, build in ipairs(additionalBuilds) do
    importCar(build.key)
    setCar(build.key)
    same(currentCar.name, build.name, build.name .. " is in the import catalog")
    assert(#currentCar.parts >= 15, build.name .. " has a full listed build")
    assert(table.concat(currentCar.parts, " "):find(build.engine, 1, true),
           build.name .. " build includes its engine")
end

same(currentCar.special, "Mechanical four-wheel-steering (4WS) coupe build",
     "the Prelude build identifies its four-wheel steering")
assert(table.concat(currentCar.parts, " "):find("4WS rear-steering", 1, true),
       "the Prelude parts include the four-wheel-steering system")

importCar("zipzap")
setCar("zipzap")
same(currentCar.chargeKWh, imports.zipzap.batteryCapacityKWh,
     "the electric car starts with a full battery")
same(driveCurrentCar(50), true, "the electric car can complete a 50 km trip")
same(currentCar.chargeKWh, 41, "electric driving uses the listed energy rate")
same(currentCar.fuel, 0, "electric driving does not consume gasoline")
same(currentCar.boostPsi, 0, "electric driving does not report turbo boost")
assert(currentCar.temperatureC > 20,
       "driving warms the electric motor temperature sensor")
setCar("deliveryVan")
setCar("zipzap")
same(currentCar.chargeKWh, 41, "battery use persists when switching vehicles")

local specOutput = {}
local originalPrint = print
print = function(line)
    specOutput[#specOutput + 1] = line
end
showVehicleSpecs()
showVehicleGauges()
print = originalPrint
local electricSpecsText = table.concat(specOutput, "\n")
assert(electricSpecsText:find("Curb weight:", 1, true)
       and electricSpecsText:find("kWh/100 km", 1, true)
       and electricSpecsText:find("Battery gauge:", 1, true)
       and electricSpecsText:find("Motor temperature:", 1, true)
       and electricSpecsText:find("Boost gauge: not equipped", 1, true),
       "electric vehicle specs and gauges display battery, temperature, and boost state")

setCar("subaruWrxSti2009")
local output = {}
print = function(line)
    output[#output + 1] = line
end
showVehicleBuild()
print = originalPrint
assert(table.concat(output, "\n"):find("DCCD", 1, true),
       "the vehicle build display lists the installed parts")

print("Vehicle garage checks passed.")
