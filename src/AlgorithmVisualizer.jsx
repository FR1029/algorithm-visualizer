import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ChevronDown } from 'lucide-react';

const AlgorithmVisualizer = () => {
    const [algorithm, setAlgorithm] = useState('bubble');
    const [array, setArray] = useState([]);
    const [isRunning, setIsRunning] = useState(false);
    const [speed, setSpeed] = useState(50);
    const [comparing, setComparing] = useState([]);
    const [sorted, setSorted] = useState([]);
    const [swapping, setSwapping] = useState([]);
    const [currentStep, setCurrentStep] = useState('');
    const [arraySize, setArraySize] = useState(30);
    const animationRef = useRef(null);
    const shouldStopRef = useRef(false);

    useEffect(() => {
        generateArray();
    }, [arraySize]);

    const generateArray = () => {
        const newArray = Array.from({ length: arraySize }, () => 
            Math.floor(Math.random() * 90) + 10
        );
        setArray(newArray);
        setSorted([]);
        setComparing([]);
        setSwapping([]);
        setCurrentStep('Click Start for visualization');
    };

    const sleep = (ms) => {
        return new Promise(resolve => {
            animationRef.current = setTimeout(resolve, ms);
        });
    };

    const bubbleSort = async (arr) => {
        const n = arr.length;
        const newArr = [...arr];
    
        for (let i = 0; i < n - 1; i++) {
            if (shouldStopRef.current) break;
            for (let j = 0; j < n - i - 1; j++) {
                if (shouldStopRef.current) break;
                setCurrentStep(`Comparing elements at index ${j} and ${j + 1}`);
                setComparing([j, j + 1]);
                await sleep(1000 - speed * 10);
                if (newArr[j] > newArr[j + 1]) {
                    setCurrentStep(`Swapping ${newArr[j]} and ${newArr[j + 1]}`);
                    setSwapping([j, j + 1]);
                    [newArr[j], newArr[j + 1]] = [newArr[j + 1], newArr[j]];
                    setArray([...newArr]);
                    await sleep(1000 - speed * 10);
                    setSwapping([]);
                }
                setComparing([]);
            }
            setSorted(prev => [...prev, n - i - 1]);
        }
        setSorted(prev => [...prev, 0]);
        setCurrentStep('Sorting complete!');
    };

    const insertionSort = async (arr) => {
        const n = arr.length;
        const newArr = [...arr];
        setSorted([0]);
        for (let i = 1; i < n; i++) {
            if (shouldStopRef.current) break;
            let key = newArr[i];
            let j = i - 1;
            setCurrentStep(`Inserting ${key} into sorted portion`);
            setComparing([i]);
            await sleep(1000 - speed * 10);
            while (j >= 0 && newArr[j] > key) {
                if (shouldStopRef.current) break;
                setComparing([j, j + 1]);
                setCurrentStep(`Moving ${newArr[j]} one position ahead`);
                newArr[j + 1] = newArr[j];
                setArray([...newArr]);
                await sleep(1000 - speed * 10);
                j--;
            }
            newArr[j + 1] = key;
            setArray([...newArr]);
            setSorted(prev => [...prev, i]);
            setComparing([]);
            await sleep(1000 - speed * 10);
        }
        setCurrentStep('Sorting complete!');
    };

    const mergeSort = async (arr, left = 0, right = arr.length - 1) => {
        if (left < right && !shouldStopRef.current) {
            const mid = Math.floor((left + right) / 2);
            await mergeSort(arr, left, mid);
            await mergeSort(arr, mid + 1, right);
            await merge(arr, left, mid, right);
        }
        if (left === 0 && right === arr.length - 1) {
            setSorted(Array.from({ length: arr.length }, (_, i) => i));
            setCurrentStep('Sorting complete!');
        }
    };

  const merge = async (arr, left, mid, right) => {
        let i = left;
        let j = mid + 1;
        const temp = [];
        while (i <= mid && j <= right) {
            setComparing([i, j]);
            await sleep(1000 - speed * 10);
            if (arr[i] <= arr[j]) {
            temp.push(arr[i++]);
            } else {
            temp.push(arr[j++]);
            }
            setComparing([]);
        }
        while (i <= mid) temp.push(arr[i++]);
        while (j <= right) temp.push(arr[j++]);
        for (let k = 0; k < temp.length; k++) {
            arr[left + k] = temp[k];
            setArray([...arr]);
            await sleep(1000 - speed * 10);
        }
    };


    const startVisualization = async () => {
        setIsRunning(true);
        shouldStopRef.current = false;
        setSorted([]);
        setComparing([]);
        setSwapping([]);
        const sortingAlgorithms = {
            bubble: bubbleSort,
            insertion: insertionSort,
            merge: mergeSort
        };
        await sortingAlgorithms[algorithm](array);
        setIsRunning(false);
    };

    const stopVisualization = () => {
        shouldStopRef.current = true;
        clearTimeout(animationRef.current);
        setIsRunning(false);
        setComparing([]);
        setSwapping([]);
    };

    const getBarColor = (index) => {
        if (sorted.includes(index)) return 'bg-green-500';
        if (swapping.includes(index)) return 'bg-red-500';
        if (comparing.includes(index)) return 'bg-yellow-400';
        return 'bg-blue-500';
    };

    const maxHeight = Math.max(...array);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold text-white mb-2">Algorithm Visualizer</h1>
                    <p className="text-gray-300">Watch sorting algorithms come to life</p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 shadow-2xl border border-white/20">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-200 mb-2">Algorithm</label>
                            <select value={algorithm}
                                    onChange={(e) => setAlgorithm(e.target.value)}
                                    disabled={isRunning}
                                    className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg
                                    text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                            >
                                <option value="bubble">Bubble Sort</option>
                                <option value="insertion">Insertion Sort</option>
                                <option value="merge">Merge Sort</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-200 mb-2">Speed: {speed}%</label>
                            <input type="range" min="10" max="100" value={speed}
                                    onChange={(e) => setSpeed(Number(e.target.value))}
                                    disabled={isRunning}
                                    className="w-full h-2 bg-white/20 rounded-lg
                                    appearance-none cursor-pointer disabled:opacity-50"
                            />
                        </div>
                        <div>
                        <label className="block text-sm font-medium text-gray-200 mb-2">Array Size: {arraySize}</label>
                        <input type="range" min="10" max="100" value={arraySize}
                            onChange={(e) => setArraySize(Number(e.target.value))}
                            disabled={isRunning}
                            className="w-full h-2 bg-white/20 rounded-lg
                            appearance-none cursor-pointer disabled:opacity-50"
                        />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <button onClick={startVisualization} disabled={isRunning} className="flex items-center gap-2
                        px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white
                        rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700
                        transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        >
                            <Play size={20}/> Start
                        </button>
                        <button onClick={stopVisualization} disabled={!isRunning} className="flex items-center gap-2
                        px-6 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white
                        rounded-lg font-semibold hover:from-red-600 hover:to-rose-700
                        transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        >
                            <Pause size={20}/> Stop
                        </button>
                        <button onClick={generateArray} disabled={isRunning}className="flex items-center gap-2
                        px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white
                        rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-700
                        transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        >
                            <RotateCcw size={20} /> Generate New Array
                        </button>
                    </div>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 shadow-2xl border border-white/20">
                    <div className="mb-4">
                        <p className="text-lg text-gray-200 font-medium">
                            Current Step: <span className="text-yellow-300">{currentStep}</span>
                        </p>
                    </div>
                    <div className="flex items-end justify-center gap-1 h-96 bg-black/20 rounded-lg p-4">
                        {array.map((value, index) => (
                        <div key={index} className={`flex-1 ${getBarColor(index)} transition-all
                            duration-300 rounded-t-sm flex items-end justify-center relative group`}
                            style={{ height: `${(value / maxHeight) * 100}%`, minWidth: '4px'}}
                        >
                            {arraySize <= 50 && (
                                <span className="text-xs text-white font-bold mb-1
                                    opacity-0 group-hover:opacity-100 transition-opacity">
                                    {value}
                                </span>
                            )}
                        </div>
                        ))}
                    </div>
                </div>
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
                    <h2 className="text-2xl font-bold text-white mb-4">Legend</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-blue-500 rounded"></div>
                                <span className="text-gray-200">Unsorted</span>
                            </div>
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-yellow-400 rounded"></div>
                                <span className="text-gray-200">Comparing</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-red-500 rounded"></div>
                                <span className="text-gray-200">Swapping</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-green-500 rounded"></div>
                                <span className="text-gray-200">Sorted</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AlgorithmVisualizer;