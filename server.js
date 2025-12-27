const express = require('express');
const { ethers } = require('ethers');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());



// 1. Connect to Ganache (Check your port, usually 7545 or 8545)
const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:7545");

// 2. YOUR CONTRACT ADDRESS (Get this from Remix/Deploy tab)
const contractAddress = "0x5225351bc9719837cdf0be1d7a528d9d3d605ab9"; // <<< PASTE YOUR DEPLOYED ADDRESS HERE

// 3. YOUR ADMIN ADDRESS (The first address in Ganache)
// We need this to verify users

const adminAddress = "0xc091F4b30c26926169C9Ca98a1e7ee2dDD38E9AB"; // <<< PASTE YOUR 1ST GANACHE ADDRESS HERE

// 4. THE ABI (We need this to talk to your code)
const contractABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "importer",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "exporter",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			}
		],
		"name": "DealCreatedEvent",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "dealId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "payer",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "payee",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			}
		],
		"name": "PaymentDeposited",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "dealId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "receiver",
				"type": "address"
			}
		],
		"name": "PaymentRefunded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "dealId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "receiver",
				"type": "address"
			}
		],
		"name": "PaymentReleased",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "user",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "role",
				"type": "string"
			}
		],
		"name": "UserRegistered",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "user",
				"type": "address"
			}
		],
		"name": "UserVerified",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "admin",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "approveDealByExporter",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_user",
				"type": "address"
			}
		],
		"name": "checkUserDetails",
		"outputs": [
			{
				"components": [
					{
						"internalType": "string",
						"name": "name",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "role",
						"type": "string"
					},
					{
						"internalType": "bool",
						"name": "verified",
						"type": "bool"
					},
					{
						"internalType": "address",
						"name": "wallet",
						"type": "address"
					}
				],
				"internalType": "struct UserRegistration.User",
				"name": "",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_exporter",
				"type": "address"
			},
			{
				"internalType": "string",
				"name": "_goods",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "_amount",
				"type": "uint256"
			}
		],
		"name": "createNewDeal",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "dealCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "deals",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "importer",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "exporter",
				"type": "address"
			},
			{
				"internalType": "string",
				"name": "goodsDescription",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "documentHash",
				"type": "string"
			},
			{
				"internalType": "bool",
				"name": "approved",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "deliveryVerified",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_dealId",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "_payee",
				"type": "address"
			}
		],
		"name": "depositToEscrow",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_dealId",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "goodsDelivered",
				"type": "bool"
			}
		],
		"name": "finalizeDealPayment",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_user",
				"type": "address"
			}
		],
		"name": "flagSuspiciousUser",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "flaggedUsers",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "getDealDetails",
		"outputs": [
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "id",
						"type": "uint256"
					},
					{
						"internalType": "address",
						"name": "importer",
						"type": "address"
					},
					{
						"internalType": "address",
						"name": "exporter",
						"type": "address"
					},
					{
						"internalType": "string",
						"name": "goodsDescription",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "amount",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "documentHash",
						"type": "string"
					},
					{
						"internalType": "bool",
						"name": "approved",
						"type": "bool"
					},
					{
						"internalType": "bool",
						"name": "deliveryVerified",
						"type": "bool"
					}
				],
				"internalType": "struct DealManagement.Deal",
				"name": "",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_dealId",
				"type": "uint256"
			}
		],
		"name": "getPaymentDetails",
		"outputs": [
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "dealId",
						"type": "uint256"
					},
					{
						"internalType": "address",
						"name": "payer",
						"type": "address"
					},
					{
						"internalType": "address",
						"name": "payee",
						"type": "address"
					},
					{
						"internalType": "uint256",
						"name": "amount",
						"type": "uint256"
					},
					{
						"internalType": "bool",
						"name": "released",
						"type": "bool"
					},
					{
						"internalType": "bool",
						"name": "locked",
						"type": "bool"
					}
				],
				"internalType": "struct EscrowPayment.Payment",
				"name": "",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_user",
				"type": "address"
			}
		],
		"name": "getUser",
		"outputs": [
			{
				"components": [
					{
						"internalType": "string",
						"name": "name",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "role",
						"type": "string"
					},
					{
						"internalType": "bool",
						"name": "verified",
						"type": "bool"
					},
					{
						"internalType": "address",
						"name": "wallet",
						"type": "address"
					}
				],
				"internalType": "struct UserRegistration.User",
				"name": "",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "payments",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "dealId",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "payer",
				"type": "address"
			},
			{
				"internalType": "address",
				"name": "payee",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "released",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "locked",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_role",
				"type": "string"
			}
		],
		"name": "registerNewUser",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_user",
				"type": "address"
			}
		],
		"name": "unflagSuspiciousUser",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "_hash",
				"type": "string"
			}
		],
		"name": "uploadDealDocument",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "users",
		"outputs": [
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "role",
				"type": "string"
			},
			{
				"internalType": "bool",
				"name": "verified",
				"type": "bool"
			},
			{
				"internalType": "address",
				"name": "wallet",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "verifyDealDelivery",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_user",
				"type": "address"
			}
		],
		"name": "verifyRegisteredUser",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	}
];

// --- HELPER FUNCTION FOR GAS CALCULATION ---
const getGasDetails = (receipt) => {
    const gasUsed = receipt.gasUsed;
    const gasPrice = receipt.effectiveGasPrice;
    const gasFeeWei = gasUsed.mul(gasPrice);
    const gasFeeETH = ethers.utils.formatEther(gasFeeWei);
    
    return {
        gasUsed: gasUsed.toString(),
        gasPrice: gasPrice.toString(),
        gasFeeETH: gasFeeETH
    };
};
(async () => {
  const code = await provider.getCode(contractAddress);
  console.log("Contract code present?", code && code !== "0x");
  if (!code || code === "0x") {
    console.error("❌ No contract at contractAddress. Wrong address or wrong network/port.");
  }
})();


// --- API ENDPOINTS FOR POSTMAN ---

// 1. REGISTER USER
app.post('/register', async (req, res) => {
    try {
        const { name, role, userAddress } = req.body;
        const signer = provider.getSigner(userAddress);
        const contract = new ethers.Contract(contractAddress, contractABI, signer);

        console.log(`Registering ${name} as ${role}...`);
        const tx = await contract.registerNewUser(name, role);
        const receipt = await tx.wait();

        const gas = getGasDetails(receipt);

        res.json({ 
            status: "Success", 
            message: `Registered ${name} as ${role}`,
            transactionHash: receipt.transactionHash,
            ...gas // Adds gasUsed, gasPrice, gasFeeETH to response
        });
    } catch (e) { res.status(500).json({ error: e.reason || e.message }); }
});


// 2. VERIFY USER (Required before making a deal!)

app.post('/verify', async (req, res) => {
    try {
        const { targetUserAddress } = req.body;
        
     
        const accounts = await provider.listAccounts();
        const realAdminAddress = accounts[0]; 
        const signer = provider.getSigner(realAdminAddress);
        
        const contract = new ethers.Contract(contractAddress, contractABI, signer);

        console.log(`Admin (${realAdminAddress}) verifying user ${targetUserAddress}...`);

        
        const tx = await contract.verifyRegisteredUser(targetUserAddress, {
            gasLimit: 3000000 
        });
        
        const receipt = await tx.wait();
        const gas = getGasDetails(receipt);

        res.json({ 
            statusCode: 200,
            status: "Success", 
            message: `User ${targetUserAddress} is now VERIFIED`,
            transactionHash: receipt.transactionHash,
            ...gas
        });

    } catch (e) { 
       
        console.error("Verification Error:", e);
        res.status(500).json({ 
            statusCode: 500,
            status: "Failed",
            // Try to extract the real reason if possible
            error: e.reason || e.message || "Transaction Failed on Blockchain"
        }); 
    }
});

// 3. CREATE DEAL

// 3. CREATE DEAL (Fixed: Forces transaction to reveal the real error)
app.post('/create-deal', async (req, res) => {
    try {
        const { importerAddress, exporterAddress, goods, amount } = req.body;
        
        const signer = provider.getSigner(importerAddress);
        const contract = new ethers.Contract(contractAddress, contractABI, signer);

        console.log(`Creating deal...`);
        
        // FIX: Add gasLimit to force the blockchain to accept the transaction
        const tx = await contract.createNewDeal(exporterAddress, goods, amount, {
            gasLimit: 3000000 
        });

        const receipt = await tx.wait();

        if (receipt.status === 0) {
             throw new Error("Transaction Reverted on Chain");
        }

        const gas = getGasDetails(receipt);

        // Extract Deal ID safely
        const event = receipt.events ? receipt.events.find(x => x.event === "DealCreatedEvent") : null;
        const newDealId = (event && event.args) ? event.args[0].toString() : "Unknown";

        res.json({
            status: "Success",
            message: "Deal Created",
            dealId: newDealId,
            transactionHash: receipt.transactionHash,
            ...gas
        });

    } catch (e) { 
        console.error("Transaction Error:", e);
        
        // This grabs the specific logic error from Solidity
        const reason = e.reason || e.data?.message || e.message || "Unknown Revert";
        
        res.status(500).json({ 
            statusCode: 500,
            status: "Failed",
            error: reason 
        }); 
    }
});
// 4. APPROVE DEAL (Exporter must do this first)
app.post('/approve-deal', async (req, res) => {
    try {
        const { dealId, exporterAddress } = req.body;
        // Connect as Exporter
        const signer = provider.getSigner(exporterAddress);
        const contract = new ethers.Contract(contractAddress, contractABI, signer);

        console.log(`Exporter approving deal ${dealId}...`);
        const tx = await contract.approveDealByExporter(dealId);
        const receipt = await tx.wait();

        const gas = getGasDetails(receipt);

        res.json({ 
            status: "Success", 
            message: `Deal ${dealId} Approved by Exporter`,
            transactionHash: receipt.transactionHash,
            ...gas
        });
    } catch (e) { res.status(500).json({ error: e.reason || e.message }); }
});

// 5. VERIFY DELIVERY (Admin does this at the end)
app.post('/verify-delivery', async (req, res) => {
    try {
        const { dealId } = req.body;
        // Connect as Admin
        const signer = provider.getSigner(adminAddress);
        const contract = new ethers.Contract(contractAddress, contractABI, signer);

        console.log(`Admin verifying delivery for deal ${dealId}...`);
        const tx = await contract.verifyDealDelivery(dealId);
        const receipt = await tx.wait();

        const gas = getGasDetails(receipt);

        res.json({ 
            status: "Success", 
            message: `Deal ${dealId} Delivery Verified by Admin`,
            transactionHash: receipt.transactionHash,
            ...gas
        });
    } catch (e) { res.status(500).json({ error: e.reason || e.message }); }
});


// 6. DEPOSIT TO ESCROW (Importer pays, Exporter is the Payee)
app.post('/deposit', async (req, res) => {
    try {
        
        const { dealId, importerAddress, payeeAddress, amountETH } = req.body;

        const signer = provider.getSigner(importerAddress);
        const contract = new ethers.Contract(contractAddress, contractABI, signer);

        console.log(`Depositing ${amountETH} ETH for deal ${dealId} to payee ${payeeAddress}...`);

        const options = { value: ethers.utils.parseEther(amountETH) };

        const tx = await contract.depositToEscrow(dealId, payeeAddress, options);
        
        const receipt = await tx.wait();
        const gas = getGasDetails(receipt);

        res.json({ 
            status: "Success", 
            message: "Funds Deposited to Escrow",
            transactionHash: receipt.transactionHash,
            ...gas
        });
    } catch (e) {
        res.status(500).json({ error: e.reason || e.message });
    }
});

app.get('/check-user/:address', async (req, res) => {
    try {
        const userAddress = req.params.address;
        
      
        const contract = new ethers.Contract(contractAddress, contractABI, provider);
        
       
        const user = await contract.getUser(userAddress);
        
        res.json({
            address: userAddress,
            name: user.name,
            role: user.role,       // <--- CHECK THIS
            isVerified: user.verified, // <--- CHECK THIS
            wallet: user.wallet
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.listen(3000, () => console.log('Server ready on port 3000'));