(() => {
  const lab = document.querySelector("#aero-live-demo");
  if (!lab) return;

  const vehicles = {
    f1: {
      name: "Formula 1",
      label: "Racing car",
      dragArea: 1.5,
      verticalArea: 3.1,
      explanation: "F1 wings and the floor are designed to create useful downforce as well as drag. At higher speed, the tyres are pressed harder into the track, helping cornering grip."
    },
    road: {
      name: "Road car",
      label: "Passenger car",
      dragArea: 0.65,
      verticalArea: 0.18,
      explanation: "A road car usually aims for low drag and stable handling. At highway speed, reducing drag can lower the energy needed to keep moving."
    },
    truck: {
      name: "Commercial truck",
      label: "Heavy vehicle",
      dragArea: 5.2,
      verticalArea: -0.55,
      explanation: "A truck's larger frontal area means more air resistance in this example. Small reductions from fairings and smoother airflow can add up across many kilometres."
    }
  };
  const airDensity = 1.225;
  const speedInput = lab.querySelector("#aero-speed");
  const speedOutput = lab.querySelector("#aero-speed-value");
  const dragOutput = lab.querySelector("#aero-drag");
  const powerOutput = lab.querySelector("#aero-power");
  const verticalOutput = lab.querySelector("#aero-vertical");
  const comparisonBody = lab.querySelector("#aero-comparison");
  const explanation = lab.querySelector("#aero-explanation");
  const sceneLabel = lab.querySelector("#aero-scene-label");
  const shapeGroups = {
    f1: lab.querySelector("#aero-shape-f1"),
    road: lab.querySelector("#aero-shape-road"),
    truck: lab.querySelector("#aero-shape-truck")
  };
  const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
  let selectedVehicle = "f1";

  function calculate(vehicle, speedKmh) {
    const speed = speedKmh / 3.6;
    const dynamicPressure = 0.5 * airDensity * speed * speed;
    const drag = dynamicPressure * vehicle.dragArea;
    return {
      drag,
      power: drag * speed,
      vertical: dynamicPressure * vehicle.verticalArea
    };
  }

  function formatVertical(force) {
    if (Math.abs(force) < 0.5) return "≈ 0 N";
    return `${numberFormat.format(Math.abs(force))} N ${force > 0 ? "downforce" : "lift"}`;
  }

  function updateDemo() {
    const speed = Number(speedInput.value);
    const selected = vehicles[selectedVehicle];
    const selectedResult = calculate(selected, speed);

    speedOutput.value = `${speed} km/h`;
    speedOutput.textContent = `${speed} km/h`;
    dragOutput.textContent = `${numberFormat.format(selectedResult.drag)} N`;
    powerOutput.textContent = `${(selectedResult.power / 1000).toFixed(1)} kW`;
    verticalOutput.textContent = formatVertical(selectedResult.vertical);
    explanation.textContent = selected.explanation;
    sceneLabel.textContent = `${selected.name} · ${selected.label}`;
    lab.style.setProperty("--flow-duration", `${Math.max(1.2, 8.5 - speed / 35)}s`);

    Object.entries(shapeGroups).forEach(([key, group]) => {
      group.style.display = key === selectedVehicle ? "" : "none";
    });
    lab.querySelectorAll("[data-aero-vehicle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.aeroVehicle === selectedVehicle));
    });

    comparisonBody.innerHTML = Object.entries(vehicles).map(([key, vehicle]) => {
      const result = calculate(vehicle, speed);
      return `<tr aria-current="${key === selectedVehicle}"><th scope="row">${vehicle.name}</th><td>${numberFormat.format(result.drag)} N</td><td>${(result.power / 1000).toFixed(1)} kW</td><td>${formatVertical(result.vertical)}</td></tr>`;
    }).join("");
  }

  lab.addEventListener("click", (event) => {
    const button = event.target.closest("[data-aero-vehicle]");
    if (!button || !lab.contains(button)) return;
    selectedVehicle = button.dataset.aeroVehicle;
    updateDemo();
  });
  speedInput.addEventListener("input", updateDemo);
  updateDemo();
})();
